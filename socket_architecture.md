# Socket.io Real-Time Messaging Architecture Design
**Production Presence, Event Handling, and Lifecycle Specification**

---

## 1. Connection & Authentication Flow

Socket.io establishes a real-time connection by upgrading a stateless HTTP connection to a stateful WebSocket TCP connection. In our architecture, this connection is guarded by JWT verification.

```text
  React Client (io-client)           Socket.io Handshake Middleware           MongoDB / User model
            |                                      |                                    |
            |-------- Connect Request ------------>|                                    |
            |   (auth: { token: Bearer <jwt> })    |-- Verify signature                 |
            |                                      |-- Decode user ID                   |
            |                                      |                                    |
            |                                      |-------- Query User by ID --------->|
            |                                      |<------- Return User Info ----------|
            |                                      |                                    |
            |<------- Connect Success -------------|-- Bind user object to socket       |
            |                                      |                                    |
```

### Handshake Authentication
When the client initiates connection, they supply their JWT inside the handshake configuration payload:
```javascript
const socket = io(SOCKET_URL, {
  auth: {
    token: `Bearer ${localStorage.getItem('token')}`
  }
});
```
The server interceptor verifies this token. If signature validation fails, connection is aborted immediately.

---

## 2. Preventing Duplicate Users (Multi-Tab Reference Counting)

A common bug in real-time chat apps is the "duplicate presence toggle." If a user opens 3 tabs, they have 3 active sockets. When they close 1 tab, the server receives a `disconnect` event. If the server simply marks the user as offline, the remaining 2 tabs are still active, yet other users see them as offline.

### The Solution: Private Room Reference Counting
Socket.io allows grouping sockets into rooms. Every socket belonging to a user automatically joins a room named after their unique database `userId` (`socket.join(userId)`). We check the count of connected sockets in this user-specific room to determine online status.

- **On Connect**: 
  1. Join socket to `userId` room.
  2. Query the room's current socket count:
     `const activeSockets = await io.in(userId).fetchSockets();`
  3. If `activeSockets.length === 1` (the connecting socket is the only socket), it is the user's **first active tab**. Mark the user as **Online** in MongoDB and broadcast presence.
  4. If `activeSockets.length > 1`, they already have active tabs. Keep their status online and skip database mutations.

- **On Disconnect**:
  1. Trigger disconnect handler.
  2. Query the room's current socket count:
     `const activeSockets = await io.in(userId).fetchSockets();`
  3. If `activeSockets.length === 0` (no tabs remaining), it was the user's **last active tab**. Mark the user as **Offline** in MongoDB and broadcast presence.
  4. If `activeSockets.length > 0`, they still have active tabs. Keep status online and skip database mutations.

---

## 3. Event Reference Directory

Here is the exhaustive directory of socket events, parameters, and behaviors:

### Client-to-Server Events (Emitted by Client)

| Event Name | Payload Structure | Description | Server Action |
| :--- | :--- | :--- | :--- |
| `joinRoom` | `{ roomId: string }` | Client joins a chat room channel. | Joins the socket to the socket channel matching `roomId`. |
| `leaveRoom` | `{ roomId: string }` | Client leaves a chat room channel. | Leaves the socket channel matching `roomId`. |
| `chatMessage` | `{ roomId: string, text: string }` | Submits a group message to a room. | Saves message to DB, populates sender, emits `chatMessage` to everyone in the room. |
| `privateMessage` | `{ recipientId: string, roomId: string, text: string }` | Sends a direct message. | Saves message to DB, populates sender, emits `privateMessage` to recipient and sender rooms. |
| `typing` | `{ roomId: string }` | Emitted when user starts typing. | Broadcasts `typing` event to all other members in `roomId`. |
| `stopTyping` | `{ roomId: string }` | Emitted when user stops typing. | Broadcasts `stopTyping` event to all other members in `roomId`. |

### Server-to-Client Events (Emitted by Server)

| Event Name | Payload Structure | Description | Trigger Condition |
| :--- | :--- | :--- | :--- |
| `onlineUsers` | `Array<User>` | Sends the initial list of online users. | Triggered immediately on connection handshake validation. |
| `user_status` | `{ userId: string, isOnline: boolean, lastSeen: Date }` | Updates presence of a user. | Triggered when a user connects (first tab) or disconnects (last tab). |
| `chatMessage` | `{ _id: string, room: string, sender: User, text: string, createdAt: Date }` | Distributes group messages. | Broadcast to the channel `roomId` after message is saved. |
| `privateMessage`| `{ _id: string, room: string, sender: User, text: string, createdAt: Date }` | Distributes direct messages. | Broadcast to the individual user rooms of both sender and recipient. |
| `typing` | `{ roomId: string, userId: string, username: string }` | Renders typing notification. | Broadcast to room members when a member starts typing. |
| `stopTyping` | `{ roomId: string, userId: string, username: string }` | Hides typing notification. | Broadcast to room members when a member stops typing. |
| `error` | `{ message: string }` | Sends execution error to client. | Triggered when a socket action fails (e.g. database save error). |

---

## 4. Reconnect & Memory Cleanup Logic

### Client-side Reconnect Logic
If the client loses network connectivity, the browser client enters a reconnection state.
1. `socket.io-client` attempts reconnection using **exponential backoff** policies (defaulting to a delay between 1s and 5s).
2. Upon successful reconnection, the client automatically re-authenticates via the handshake token.
3. **Important React Lifecycle Step**: Since the server socket ID changes on reconnect, the client must re-subscribe to active room channels. The React client listens to the `connect` event and calls `socket.emit('joinRoom', activeRoomId)` to ensure they continue receiving messages.

### Memory Leak Prevention (Client & Server)
- **Server**: When a client disconnects, Socket.io automatically removes the socket from all rooms it joined (e.g. `roomId` and `userId` rooms) and cleans up its own event listeners.
- **Client (React)**: React components mount and unmount. If we register socket listeners inside a component (`socket.on('event', handler)`) and don't unregister them when the component unmounts or dependencies change, we get **duplicate listener execution**.
  - *Mitigation*: Always call `socket.off('event', handler)` in the cleanup function of `useEffect`.

---

## 5. Complete Implementation Reference

The full server-side and client-side codes implemented in this project are configured in:
- Server Socket Entry: [`server/socket/socketHandler.js`](file:///home/rishav/Code/WebDev/RealTimeChatApp/server/socket/socketHandler.js)
- Client Socket Provider: [`frontend/src/context/SocketContext.js`](file:///home/rishav/Code/WebDev/RealTimeChatApp/frontend/src/context/SocketContext.js)
