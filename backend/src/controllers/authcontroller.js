
import db from "../config/db.js";
import {companies, users} from "../db/schema.js";
import {eq, sql} from "drizzle-orm";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";

const register = async (req, res) => {
      
    const { verificationToken, adminName, password, confirmPassword } = req.body;
    const adminEmail = req.body.adminEmail?.trim().toLowerCase();
    
    try{
       if(!verificationToken || !adminName || !adminEmail || !password || !confirmPassword){
            return res.status(400).json({message: "All fields are required"});
    }

        if(password !== confirmPassword || password.length < 8){
            return res.status(400).json({message: "Password must be at least 8 characters and match the confirm password"});
        }

        //GST token verification
        let decoded;

        try{
            decoded = jwt.verify(verificationToken, process.env.JWT_SECRET);
        }catch(error){
            return res.status(401).json({message: "GST verification expired. Please verify again."});
        }

        if(decoded.purpose !== "gst-verification" || !decoded.business){
            return res.status(401).json({message: "Invalid GST verification token"});
        }

        const business = decoded.business;

        if (
            !business.gstin ||
            business.gstin !== decoded.gstin ||
            business.status?.toLowerCase() !== "active" ||
            business.block_status?.toLowerCase() === "blocked"
        ) {
            return res.status(400).json({
                message: "Business GST registration is not eligible"
            });
        }

        //Check existing GSTIN
        const [existingCompany] = await db.select()
            .from(companies)
            .where(eq(companies.gstin, business.gstin));

        if (existingCompany) {
            return res.status(409).json({
                message: "This GSTIN is already registered"
            });
        }

        //Check existing User
        const [existingUser] = await db.select()
            .from(users)
        .where(eq(sql`lower(${users.email})`, adminEmail));

        if(existingUser){
            return res.status(409).json({message: "User already exists"});
        }

        const hashedPassword = await bcryptjs.hash(password, 10);

        //Create Company
        const [company] = await db.insert(companies)
        .values({
            name: business.legal_name || business.trade_name,
            gstin: business.gstin,
            legalName: business.legal_name,
            tradeName: business.trade_name,
            gstStatus: business.status,
            taxpayerType: business.taxpayer_type,
            businessConstitution: business.business_constitution,
            registrationDate: business.registration_date,
            cancellationDate: business.cancellation_date,
            stateCode: business.state_code,
            stateJurisdiction: business.state_jurisdiction,
            address: business.address,
            pincode: business.pincode,
            addressDetails: business.address_details,
            additionalAddresses: business.additional_addresses,
            natureOfBusiness: business.nature_of_business,
            blockStatus: business.block_status,
            einvoiceStatus: business.einvoice_status,
            gstVerified: true,
            gstVerifiedAt: new Date(),
            gstVerificationProvider: "gstinapi",
            gstProfileComplete: true
        }).returning();

        //Create Admin
        const [admin] = await db.insert(users)
        .values({
            companyId: company.id,
            name: adminName,
            email: adminEmail,
            password: hashedPassword,
            role: "Admin"
        }).returning();

        //Generate Login Token
        const token = jwt.sign(
        {
            id: admin.id,
            companyId: admin.companyId,
            name: admin.name,
            email: admin.email,
            role: admin.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
        );

        //Set Cookie
        res.cookie("token",token,{
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === "production" ? "none" : "lax"),
            domain: process.env.COOKIE_DOMAIN || undefined,
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(201).json({
            success: true,
            message: "Business and Admin registered successfully"
        });

    }catch(error){
        console.error(error);
        return res.status(500).json({success: false, message: "Registration failed"});
    }
};


const login =async (req, res) => {

    const {email, password} = req.body;

    try{
        const normalizedEmail = email?.trim().toLowerCase();
        if (!normalizedEmail || !password) {
            return res.status(400).json({success: false, message: "Email and password are required"});
        }

        const [user] = await db.select()
        .from(users)
        .where(eq(sql`lower(${users.email})`, normalizedEmail));

        if (!user) {
            return res.status(404).json({success: false,message: "User not found"});
        }

        if (!user.isActive) {
            return res.status(403).json({success: false,message: "This account is inactive. Contact your Admin."});
        }

        const matchedPassword = await bcryptjs.compare(password, user.password);

        if(!matchedPassword){
            return res.status(401).json({success: false,message: "Invalid credentials"});
        }

        const token = jwt.sign(
        {
            id: user.id,
            companyId: user.companyId,
            name: user.name,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === "production" ? "none" : "lax"),
            domain: process.env.COOKIE_DOMAIN || undefined,
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            role: user.role
        });

    }catch(error){
        console.error(error);
        return res.status(500).json({success: false,message: "Login failed"});
    }
};

export {register, login};
