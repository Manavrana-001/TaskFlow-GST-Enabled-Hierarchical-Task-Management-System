import jwt from "jsonwebtoken";
import {fetchGSTDetails} from '../services/gstService.js';


const verifyGST = async (req, res) => {
      try{
        if (!process.env.GSTIN_API_KEY) {
            return res.status(503).json({message: "GST verification is not configured on this server"});
        }
        const {gstin} = req.body;

        if(!gstin){
            return res.status(400).json({message: "GSTIN is required"});
        }

        const normalizedGSTIN = gstin.trim().toUpperCase();

        const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

        if(!gstinPattern.test(normalizedGSTIN)){
            return res.status(400).json({message: "Invalid GSTIN format"});
        }

        const result = await fetchGSTDetails(normalizedGSTIN);

         // Verify the GSTIN details returned from the API
        const details = result.data;
        
        if (!details) {
            return res.status(400).json({message: "Business details not found",apiResponse: result});
        }

        const returnedGSTIN = details.gstin;
        const status = details.status;
        const blockStatus = details.block_status;

        if (returnedGSTIN !== normalizedGSTIN) {
            return res.status(400).json({message: "GSTIN mismatch"});
        }

        if (status?.toLowerCase() !== "active") {
            return res.status(400).json({
                message: `GSTIN was found, but its status is ${status || "unknown"}. Only active GST registrations can register a company.`,
                gstStatus: status,
            });
        }

        if (blockStatus?.toLowerCase() === "blocked") {
            return res.status(400).json({message: "GSTIN is blocked", gstBlockStatus: blockStatus});
        }

        const verificationToken = jwt.sign(
            {
                 purpose: "gst-verification",
                 gstin: details.gstin,
                 business: details
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({message: "GSTIN is valid",verificationToken , business: details});

      }catch(error){
        console.error("Error verifying GSTIN:", error.response?.data || error.message);
        return res.status(error.status || 500).json({
            success: false,
            message: error.status ? error.message : "Unable to verify GSTIN. Please try again.",
        });
}
};

export {verifyGST};
