"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function (t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function () { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function () { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var bcryptjs_1 = require("bcryptjs");
var prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var adminPassword, admin, userPassword, testUsers, _i, testUsers_1, userData, event1, settings, event2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    adminPassword = bcryptjs_1.hashSync('admin123', 10);
                    return [4 /*yield*/, prisma.user.upsert({
                        where: { email: 'admin@eventmis.com' },
                        update: {
                            password: adminPassword,
                            role: 'admin',
                            status: 'active',
                        },
                        create: {
                            name: 'Admin User',
                            email: 'admin@eventmis.com',
                            password: adminPassword,
                            role: 'admin',
                            status: 'active',
                            phone: '+1234567890',
                        },
                    })
                        // Create additional test users
                    ];
                case 1:
                    admin = _a.sent();
                    userPassword = bcryptjs_1.hashSync('user123', 10);
                    testUsers = [
                        {
                            name: 'John Dioe',
                            email: 'john@eventmis.com',
                            role: 'user',
                            status: 'active',
                            phone: '+1987654321',
                        },
                        {
                            name: 'Jane Smith',
                            email: 'jane@eventmis.com',
                            role: 'user',
                            status: 'active',
                            phone: '+1122334455',
                        },
                        {
                            name: 'Mark Wilson',
                            email: 'mark@eventmis.com',
                            role: 'user',
                            status: 'active',
                            phone: '+1567890123',
                        }
                    ];
                    _i = 0, testUsers_1 = testUsers;
                    _a.label = 2;
                case 2:
                    if (!(_i < testUsers_1.length)) return [3 /*break*/, 5];
                    userData = testUsers_1[_i];
                    return [4 /*yield*/, prisma.user.upsert({
                        where: { email: userData.email },
                        update: {
                            status: userData.status,
                            role: userData.role,
                        },
                        create: __assign(__assign({}, userData), { password: userPassword }),
                    })];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5:
                    console.log('Admin user created:', admin);
                    return [4 /*yield*/, prisma.event.upsert({
                        where: { id: 'event1' },
                        update: {},
                        create: {
                            id: 'event1',
                            name: 'Tech Conference 2025',
                            date: '2025-03-15',
                            time: '10:00 AM',
                            location: 'Convention Center',
                            attendees: 150,
                            status: 'active',
                            type: 'conference',
                            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop',
                        },
                    })
                        // Create or update system settings
                    ];
                case 6:
                    event1 = _a.sent();
                    return [4 /*yield*/, prisma.setting.upsert({
                        where: { id: 'settings' },
                        update: {
                            systemTitle: 'Event Management System',
                            systemEmail: 'system@eventmis.com',
                            systemPhone: '+1234567890',
                            timezone: 'UTC',
                            theme: 'system',
                            iconSize: 32,
                        },
                        create: {
                            id: 'settings',
                            systemTitle: 'Event Management System',
                            systemEmail: 'system@eventmis.com',
                            systemPhone: '+1234567890',
                            timezone: 'UTC',
                            theme: 'system',
                            iconSize: 32,
                        },
                    })];
                case 7:
                    settings = _a.sent();
                    return [4 /*yield*/, prisma.event.upsert({
                        where: { id: 'event2' },
                        update: {},
                        create: {
                            id: 'event2',
                            name: 'Workshop: React Best Practices',
                            date: '2025-04-20',
                            time: '2:00 PM',
                            location: 'Online',
                            attendees: 50,
                            status: 'active',
                            type: 'workshop',
                            image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=400&fit=crop',
                        },
                    })
                        // Create sample participants
                    ];
                case 8:
                    event2 = _a.sent();
                    // Create sample participants
                    return [4 /*yield*/, prisma.participant.upsert({
                        where: { id: 'participant1' },
                        update: {},
                        create: {
                            id: 'participant1',
                            fullName: 'John Doe',
                            email: 'john.doe@example.com',
                            password: bcryptjs_1.hashSync('password123', 10),
                            contact: '+1234567890',
                            eventId: event1.id,
                            status: 'Approved',
                            source: 'admin',
                        },
                    })];
                case 9:
                    // Create sample participants
                    _a.sent();
                    return [4 /*yield*/, prisma.participant.upsert({
                        where: { id: 'participant2' },
                        update: {},
                        create: {
                            id: 'participant2',
                            fullName: 'Jane Smith',
                            email: 'jane.smith@example.com',
                            password: bcryptjs_1.hashSync('password123', 10),
                            contact: '+0987654321',
                            eventId: event2.id,
                            status: 'PendingApproval',
                            source: 'registered',
                        },
                    })
                        // Create sample financial records
                    ];
                case 10:
                    _a.sent();
                    // Create sample financial records
                    return [4 /*yield*/, prisma.financialRecord.create({
                        data: {
                            category: 'Venue Rental',
                            amount: 5000.00,
                            date: new Date('2025-03-01'),
                        },
                    })];
                case 11:
                    // Create sample financial records
                    _a.sent();
                    return [4 /*yield*/, prisma.financialRecord.create({
                        data: {
                            category: 'Catering',
                            amount: 2000.00,
                            date: new Date('2025-03-10'),
                        },
                    })];
                case 12:
                    _a.sent();
                    return [4 /*yield*/, prisma.financialRecord.create({
                        data: {
                            category: 'Marketing',
                            amount: 1500.00,
                            date: new Date('2025-02-15'),
                        },
                    })
                        // Create sample messages
                    ];
                case 13:
                    _a.sent();
                    // Create sample messages
                    return [4 /*yield*/, prisma.message.createMany({
                        data: [
                            {
                                recipient: 'admin@eventmis.com',
                                subject: 'Event Registration Confirmation',
                                body: 'Thank you for registering for Tech Conference 2025. Your registration has been confirmed.',
                                type: 'confirmation',
                                read: false,
                            },
                            {
                                recipient: 'admin@eventmis.com',
                                subject: 'Payment Received',
                                body: 'We have received your payment for the workshop. See you there!',
                                type: 'notification',
                                read: true,
                            },
                        ],
                    })
                        // Create sample settings
                    ];
                case 14:
                    // Create sample messages
                    _a.sent();
                    // Create sample settings
                    return [4 /*yield*/, prisma.setting.upsert({
                        where: { id: 'settings' },
                        update: {},
                        create: {
                            id: 'settings',
                            systemTitle: 'EventMIS Admin Dashboard',
                            systemEmail: 'admin@eventmis.com',
                            systemPhone: '+1 (555) 123-4567',
                            timezone: 'UTC',
                        },
                    })];
                case 15:
                    // Create sample settings
                    _a.sent();
                    console.log('Database seeded successfully');
                    return [2 /*return*/];
            }
        });
    });
}
main()
    .then(function () {
        return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, prisma.$disconnect()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    })
    .catch(function (e) {
        return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.error(e);
                        return [4 /*yield*/, prisma.$disconnect()];
                    case 1:
                        _a.sent();
                        process.exit(1);
                        return [2 /*return*/];
                }
            });
        });
    });
