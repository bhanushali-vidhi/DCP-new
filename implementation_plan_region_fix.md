# Implementation Plan - AWS Region Fix

## Problem
The backend is throwing a `Region is missing` error during file uploads on Render.
This is because `services/s3.service.js` initializes the `S3Client` expecting `process.env.AWS_REGION`, but it's likely not set in the Render environment variables.
`services/aws.service.js` has a fallback (`|| 'eu-north-1'`), but `s3.service.js` does not.

## Proposed Changes

### 1. Update `server/services/s3.service.js`
-   Add a fallback region to the `S3Client` initialization, similar to `aws.service.js`.
-   This ensures the app doesn't crash if the env var is missing (though setting it is better).

### 2. User Instructions
-   Instruct the user to add `AWS_REGION` to their Render Environment Variables.

## Files to Modify

#### [MODIFY] [s3.service.js](file:///c:/Users/Vedant%20Hundare/OneDrive/Desktop/project-del/server/services/s3.service.js)
-   Update `region: process.env.AWS_REGION` to `region: process.env.AWS_REGION || 'eu-north-1'` (or the correct region for their bucket).

## Verification Plan
1.  **Code Review**: Verify the fallback is added.
2.  **Manual Verification**: User will need to redeploy and verify the upload creates no 500 errors.
