import db from "../config/db.js";
import { companies } from "../db/schema.js";
import { eq } from "drizzle-orm";

const getCompanyDetails = async (req, res) => {
    try {
        const [company] = await db.select()
            .from(companies)
            .where(eq(companies.id, req.user.companyId));

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }

        return res.status(200).json({
            success: true,
            company
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to fetch company details"
        });
    }
};

export { getCompanyDetails };