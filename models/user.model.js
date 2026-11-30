const { DataTypes } = require("sequelize");
const bcryptjs = require("bcryptjs");

/**
 * @openapi
 * components:
 *   schemas:
 *     CreateUserDto:
 *       type: object
 *       properties:
 *         username:
 *           type: string
 *           default: janedoe
 *         email:
 *           type: string
 *           default: jane@example.com
 *         password:
 *           type: string
 *           default: password
 *       required:
 *         - username
 *         - email
 *         - password
 *     UpdateUserDto:
 *       type: object
 *       properties:
 *         username:
 *           type: string
 *           default: janedoe
 *         email:
 *           type: string
 *           default: jane@example.com
 *         password:
 *           type: string
 *           default: password
 *     LoginDto:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           default: jane@example.com
 *         password:
 *           type: string
 *           default: password
 *       required:
 *         - email
 *         - password
 *     CreateStaffDto:
 *       type: object
 *       properties:
 *         roleId:
 *           type: string
 *         username:
 *           type: string
 *           default: librarian
 *         email:
 *           type: string
 *           default: librarian@example.com
 *         password:
 *           type: string
 *           default: password
 *       required:
 *         - roleId
 *         - username
 *         - email
 *         - password
 *     UpdateStaffDto:
 *       type: object
 *       properties:
 *         roleId:
 *           type: string
 *         username:
 *           type: string
 *           default: librarian
 *         email:
 *           type: string
 *           default: librarian@example.com
 *         password:
 *           type: string
 *           default: password
 *     UserSummaryDto:
 *       type: object
 *       nullable: true
 *       properties:
 *         id:
 *           type: string
 *         username:
 *           type: string
 *         email:
 *           type: string
 *     UserDto:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         username:
 *           type: string
 *         email:
 *           type: string
 *         isStaff:
 *           type: boolean
 *         roleId:
 *           type: string
 *           nullable: true
 *         Role:
 *           $ref: "#/components/schemas/RoleDto"
 *         createdAt:
 *           type: string
 *           format: date
 *         updatedAt:
 *           type: string
 *           format: date
 */

const userModel = (db) => {
    const User = db.define("User", {
        id: {
                        type: DataTypes.UUID,
                        allowNull: false,
                        primaryKey: true,
                        defaultValue: DataTypes.UUIDV4,
            },
            username: {
                        type: DataTypes.STRING,
                        allowNull: false,
                        unique: true,
            },
            email: {
                        type: DataTypes.STRING,
                        allowNull: false,
                        unique: true,
        },
        password: {
                        type: DataTypes.STRING,
                        allowNull: false,
        },
        isStaff: {
                        type: DataTypes.BOOLEAN,
                        defaultValue: false,
                        allowNull: false,
        },
    }, {
        hooks: {
            beforeSave: async (user) => {
                if (user.changed("password")) {
                    const salt = await bcryptjs.genSalt(10);
                    const hash = await bcryptjs.hash(user.password, salt);
                    user.password = hash;
                }
            }
        }
    });

	User.prototype.toJSON = function toJSON() {
		const values = { ...this.get() };
		delete values.password;
		return values;
	};

	return User;
};

module.exports = { userModel };
