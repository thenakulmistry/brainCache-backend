import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";

dotenv.config({ path: './.env' });

const JWT_SECRET = process.env.JWT_SECRET as string;

export const middleware = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization;
    if (!token) {
        res.status(401).json({ message: "Unauthorized" });
        return;
    }
    try {
        const user = jwt.verify(token as string, JWT_SECRET) as jwt.JwtPayload;
        req.userId = user.userId;
        next();
    } catch (e) {
        res.status(401).json({ message: "Unauthorized" });
    }
}