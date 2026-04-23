// src/lib/uploadthing-client.ts
import { generateReactHelpers } from "@uploadthing/react";

// Import the TYPE of your router from the server file, not the runtime code
import type { OurFileRouter } from "@/lib/uploadthing";

// Generate and export the hook strongly typed to your router
export const { useUploadThing, uploadFiles } = generateReactHelpers<OurFileRouter>();