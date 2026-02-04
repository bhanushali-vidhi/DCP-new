const mongoose = require('mongoose');
const SalesRecord = require('../models/SalesRecord'); // Point to the local model
// Alternatively, define the schema locally if sharing is hard, but requiring from server is okay if in same repo.
// Better practice in microservices is to have duplicated models or a shared library. 
// For this mono-repo setup, let's try to require the model from the server directory.
// Path relative to js-service/src/controllers is ../../../server/models/SalesRecord.js

const verificationService = require('../services/verificationService');
const claimVerificationService = require('../services/claimVerificationService');

const runVerification = async (data) => {
    try {
        console.log('➡️ Verification Workflow Started');

        // Fetch records that need verification.
        // Logic: Fetch records where verification is pending (null) or based on the triggered batch?
        // For simplicity, let's process the last N records or all pending ones.
        // User request says: "Processes each customer record sequentially once threshold is reached"
        // Let's Find records where finalApprovalStatus is 'Pending' or similar?
        // Or assume we process ALL relevant records.

        // Fetching records that haven't been verified yet
        const records = await SalesRecord.find({
            $or: [
                { customerVerification: null },
                { vehicleVerification: null },
                { documentVerification: null }
            ]
        }).limit(20); // Limit to batch size to avoid overload

        console.log(`🔍 Found ${records.length} records to verify`);

        for (const record of records) {
            console.log(`🔍 Processing customer_id=${record.customId || record._id}`);

            // 1. Customer Verification
            console.log('➡️ Customer Verification started');
            const customerResult = await verificationService.verifyCustomer(record);
            if (!customerResult) console.log('❌ Customer verification failed');

            // 2. Vehicle Verification
            console.log('➡️ Vehicle Verification started');
            const vehicleResult = await verifyVehicle(record);
            if (!vehicleResult) console.log('❌ Vehicle verification failed');

            // 3. Document Verification
            console.log('➡️ Document Verification started');
            const documentResult = await verifyDocument(record);
            if (!documentResult) console.log('❌ Document verification failed'); // Corrected logic

            // 4. Claim Verification
            console.log('💰 Claim verification triggered');
            const claimResult = await claimVerificationService.verifyClaims(record);

            // 5. Update MongoDB
            record.customerVerification = customerResult;
            record.vehicleVerification = vehicleResult;
            record.documentVerification = documentResult;
            record.claimVerification = claimResult;

            await record.save();
            console.log('🧾 Verification DB update completed');
        }

        console.log('🎉 All verifications completed');

    } catch (error) {
        console.error('❌ Error in verification workflow:', error);
    }
};

// Helper: Vehicle Verification
const verifyVehicle = async (record) => {
    // Logic: Compare VIN from DAN, Invoice, and MongoDB
    // Mock logic for now
    console.log('🔎 Vehicle raw values check...');
    // Real logic would be: check if chassisNumber matches some external source or consistent format
    return record.chasisNumber ? true : false;
};

// Helper: Document Verification
const verifyDocument = async (record) => {
    // Logic: Check dealer_stamp from DAN system
    // Mock logic: check if uploadData1stLot exists
    return record.uploadData1stLot ? true : false;
};

module.exports = { runVerification };
