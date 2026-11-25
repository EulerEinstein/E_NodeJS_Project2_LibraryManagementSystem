/**
 * @openapi
 * /api/users:
 *   post:
 *     tags: [Users]
 *     summary: Register a library member
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username: { type: string }
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       201: { description: User created }
 *       400: { description: Invalid input }
 *   get:
 *     tags: [Users]
 *     summary: Current user
 *     security: [{ session: [] }]
 *     responses:
 *       200: { description: Signed-in user }
 *       401: { description: Not logged in }
 *   patch:
 *     tags: [Users]
 *     summary: Update the current user
 *     security: [{ session: [] }]
 *     responses:
 *       200: { description: Updated user }
 *       400: { description: Invalid input }
 *       401: { description: Not logged in }
 * /api/users/login:
 *   post:
 *     tags: [Users]
 *     summary: Log in with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Authenticated user. Sets the session cookie. }
 *       401: { description: Unknown user or bad credentials }
 * /api/users/logout:
 *   post:
 *     tags: [Users]
 *     summary: Log out
 *     security: [{ session: [] }]
 *     responses:
 *       200: { description: Logged out }
 *       401: { description: Not logged in }
 * /api/books:
 *   get:
 *     tags: [Books]
 *     summary: List books
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: title, in: query, schema: { type: string } }
 *       - { name: author, in: query, schema: { type: string } }
 *       - { name: isAvailable, in: query, schema: { type: boolean } }
 *     responses:
 *       200: { description: Books }
 *       403: { description: Librarian access required }
 *   post:
 *     tags: [Books]
 *     summary: Create a book
 *     security: [{ session: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, author]
 *             properties:
 *               title: { type: string }
 *               author: { type: string }
 *     responses:
 *       201: { description: Book created }
 *       400: { description: Invalid input }
 * /api/books/{id}:
 *   get:
 *     tags: [Books]
 *     summary: Read one book
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       200: { description: Book }
 *       404: { description: Book not found }
 *   patch:
 *     tags: [Books]
 *     summary: Update a book title or author
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       200: { description: Book updated }
 *       404: { description: Book not found }
 *   delete:
 *     tags: [Books]
 *     summary: Delete a book
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       204: { description: Book deleted }
 *       404: { description: Book not found }
 * /api/books/{id}/lend:
 *   patch:
 *     tags: [Books]
 *     summary: Lend or return a book and store a transaction
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [action, userId]
 *             properties:
 *               action: { type: string, enum: [lend, return] }
 *               userId: { type: string, format: uuid }
 *               note: { type: string }
 *     responses:
 *       200: { description: Book updated and transaction stored }
 *       401: { description: Not logged in }
 *       403: { description: Librarian access required }
 *       409: { description: Book is not in the required state }
 * /api/transactions:
 *   get:
 *     tags: [Transactions]
 *     summary: List lending history
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: bookId, in: query, schema: { type: string, format: uuid } }
 *       - { name: borrowerId, in: query, schema: { type: string, format: uuid } }
 *       - { name: action, in: query, schema: { type: string, enum: [lend, return] } }
 *     responses:
 *       200: { description: Transactions, newest first }
 *   post:
 *     tags: [Transactions]
 *     summary: Create a lend or return transaction
 *     security: [{ session: [] }]
 *     responses:
 *       201: { description: Transaction created }
 *       409: { description: Book is not in the required state }
 * /api/transactions/{id}:
 *   get:
 *     tags: [Transactions]
 *     summary: Read one transaction
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       200: { description: Transaction }
 *       404: { description: Transaction not found }
 *   patch:
 *     tags: [Transactions]
 *     summary: Update a transaction note
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       200: { description: Transaction updated }
 *   delete:
 *     tags: [Transactions]
 *     summary: Delete a transaction
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       204: { description: Transaction deleted }
 * /api/roles:
 *   get:
 *     tags: [Roles]
 *     summary: List roles
 *     security: [{ session: [] }]
 *     responses:
 *       200: { description: Roles }
 *       403: { description: Admin access required }
 *   post:
 *     tags: [Roles]
 *     summary: Create a role
 *     security: [{ session: [] }]
 *     responses:
 *       201: { description: Role created }
 * /api/roles/{id}:
 *   patch:
 *     tags: [Roles]
 *     summary: Update a role
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       200: { description: Role updated }
 *   delete:
 *     tags: [Roles]
 *     summary: Delete a role
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       204: { description: Role deleted }
 * /api/admin/staff:
 *   get:
 *     tags: [Admin]
 *     summary: List librarian accounts
 *     security: [{ session: [] }]
 *     responses:
 *       200: { description: Staff users }
 *       403: { description: Admin access required }
 *   post:
 *     tags: [Admin]
 *     summary: Create a librarian account
 *     security: [{ session: [] }]
 *     responses:
 *       201: { description: Staff user created }
 * /api/admin/staff/{id}:
 *   patch:
 *     tags: [Admin]
 *     summary: Update a librarian account
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       200: { description: Staff updated }
 *   delete:
 *     tags: [Admin]
 *     summary: Remove librarian access from an account
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       200: { description: User is no longer staff }
 * /api/admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: List users
 *     security: [{ session: [] }]
 *     responses:
 *       200: { description: Users }
 *       403: { description: Librarian access required }
 * /api/admin/users/{id}:
 *   patch:
 *     tags: [Admin]
 *     summary: Update a member's account details
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       200: { description: User updated }
 *       403: { description: Librarians cannot edit staff accounts }
 *   delete:
 *     tags: [Admin]
 *     summary: Delete a user
 *     security: [{ session: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       204: { description: User deleted }
 */

module.exports = {};
