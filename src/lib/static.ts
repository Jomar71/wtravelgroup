export const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") ?? "";
