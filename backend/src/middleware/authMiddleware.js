import jwt from "jsonwebtoken";
import db from "../config/db.js";
import { users } from "../db/schema.js";
import { and, eq } from "drizzle-orm";

const authMiddleware = async (req, res, next) => {
    const token = req.cookies?.token;

    if(!token){
        return res.status(401).json({message: "Unauthorized! Login required"});
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const [user] = await db.select({
            id: users.id,
            companyId: users.companyId,
            name: users.name,
            email: users.email,
            role: users.role,
            managerId: users.managerId,
            isActive: users.isActive,
        }).from(users).where(and(
            eq(users.id, decoded.id),
            eq(users.companyId, decoded.companyId),
        ));

        if (!user || !user.isActive) {
            return res.status(401).json({message: "Account is unavailable. Please contact your Admin."});
        }

        let managerName = null;
        if (user.managerId) {
            const [manager] = await db.select({ name: users.name }).from(users).where(and(
                eq(users.id, user.managerId),
                eq(users.companyId, user.companyId),
            ));
            managerName = manager?.name || null;
        }

        req.user = { ...user, managerName };
        next();
    }catch(error){
        console.error(error);
        return res.status(401).json({message: "Invalid or Expired Token"});

    }
};

export default authMiddleware;
