"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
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
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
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
var express_1 = require("express");
var better_sqlite3_1 = require("better-sqlite3");
var cors_1 = require("cors");
// --- KONEKSI DATABASE KHUSUS GLITCH ---
// Glitch mengharuskan file database disimpan di dalam folder '.data' 
// agar tidak terhapus saat mesin restart.
var db = new better_sqlite3_1.default(".data/aquacalc.db");
// Initialize Database
db.exec("\n  CREATE TABLE IF NOT EXISTS admin (\n    id INTEGER PRIMARY KEY AUTOINCREMENT,\n    username TEXT UNIQUE,\n    password TEXT\n  );\n\n  CREATE TABLE IF NOT EXISTS records (\n    id INTEGER PRIMARY KEY AUTOINCREMENT,\n    name TEXT,\n    origin TEXT,\n    address TEXT,\n    latitude REAL,\n    longitude REAL,\n    calculation_data TEXT,\n    created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n  );\n\n  CREATE TABLE IF NOT EXISTS settings (\n    key TEXT PRIMARY KEY,\n    value TEXT\n  );\n");
// Migration: Add location columns if not exists
try {
    db.exec("ALTER TABLE records ADD COLUMN latitude REAL");
    db.exec("ALTER TABLE records ADD COLUMN longitude REAL");
}
catch (e) { }
// Migration: Add aquacultureName column if not exists
try {
    db.exec("ALTER TABLE records ADD COLUMN aquacultureName TEXT");
}
catch (e) { }
// Insert default logo if not exists
var logoExists = db.prepare("SELECT * FROM settings WHERE key = 'logo_url'").get();
if (!logoExists) {
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("logo_url", "");
}
// Insert default wallpapers if not exists
var wallpapersExist = db.prepare("SELECT * FROM settings WHERE key = 'wallpapers'").get();
if (!wallpapersExist) {
    var defaultWallpapers = [
        'https://images.unsplash.com/photo-1583417267839-4375807f4460?auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1516575334481-f85287c2c82d?auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1534043464124-3be32fe000c9?auto=format&fit=crop&q=80'
    ];
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("wallpapers", JSON.stringify(defaultWallpapers));
}
// Clear records as requested
// db.exec("DELETE FROM records"); // <- SAYA MATIKAN SEMENTARA AGAR DATA BAPAK TIDAK HILANG SAAT RESTART
// Insert default admin if not exists
var adminExists = db.prepare("SELECT * FROM admin WHERE username = 'admin'").get();
if (!adminExists) {
    db.prepare("INSERT INTO admin (username, password) VALUES (?, ?)").run("admin", "123");
}
function startServer() {
    return __awaiter(this, void 0, void 0, function () {
        var app, port;
        return __generator(this, function (_a) {
            app = (0, express_1.default)();
            // Mengizinkan Tampilan web di cPanel memanggil mesin di Glitch
            app.use((0, cors_1.default)());
            app.use(express_1.default.json({ limit: '10mb' }));
            // API Routes
            app.post("/api/login", function (req, res) {
                var _a = req.body, username = _a.username, password = _a.password;
                var user = db.prepare("SELECT * FROM admin WHERE username = ? AND password = ?").get(username, password);
                if (user) {
                    res.json({ success: true, token: "mock-token-123" });
                }
                else {
                    res.status(401).json({ success: false, message: "Username atau password salah" });
                }
            });
            app.post("/api/admin/change-password", function (req, res) {
                var newPassword = req.body.newPassword;
                db.prepare("UPDATE admin SET password = ? WHERE username = 'admin'").run(newPassword);
                res.json({ success: true });
            });
            app.post("/api/save-calculation", function (req, res) {
                var _a = req.body, name = _a.name, origin = _a.origin, aquacultureName = _a.aquacultureName, address = _a.address, latitude = _a.latitude, longitude = _a.longitude, data = _a.data;
                db.prepare("INSERT INTO records (name, origin, aquacultureName, address, latitude, longitude, calculation_data) VALUES (?, ?, ?, ?, ?, ?, ?)").run(name, origin, aquacultureName, address, latitude, longitude, JSON.stringify(data));
                res.json({ success: true });
            });
            app.get("/api/settings", function (req, res) {
                var settings = db.prepare("SELECT * FROM settings").all();
                var settingsMap = settings.reduce(function (acc, s) {
                    acc[s.key] = s.value;
                    return acc;
                }, {});
                res.json(settingsMap);
            });
            app.post("/api/admin/settings", function (req, res) {
                var _a = req.body, logo_url = _a.logo_url, wallpapers = _a.wallpapers;
                if (logo_url !== undefined) {
                    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('logo_url', ?)").run(logo_url);
                }
                if (wallpapers !== undefined) {
                    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('wallpapers', ?)").run(JSON.stringify(wallpapers));
                }
                res.json({ success: true });
            });
            app.get("/api/admin/records", function (req, res) {
                var records = db.prepare("SELECT * FROM records ORDER BY created_at DESC").all();
                res.json(records.map(function (r) { return (__assign(__assign({}, r), { calculation_data: JSON.parse(r.calculation_data) })); }));
            });
            app.delete("/api/admin/records/:id", function (req, res) {
                var id = req.params.id;
                db.prepare("DELETE FROM records WHERE id = ?").run(id);
                res.json({ success: true });
            });
            // Tes Mesin Hidup
            app.get("/", function (req, res) {
                res.send("Mesin Backend Saku Banyu Aktif dan Berjalan Sempurna!");
            });
            port = process.env.PORT || 3000;
            app.listen(port, function () {
                console.log("Server Backend berjalan mantap di port ".concat(port));
            });
            return [2 /*return*/];
        });
    });
}
startServer();
