import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const folder = (formData.get("folder") as string) || "suvet";
    const resourceType = (formData.get("resourceType") as string) || "image";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

    // Determine correct resource type based on file
    const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
    const finalResourceType = isPdf ? "raw" : (resourceType || "image");

    // Upload to Cloudinary
    const result = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader.upload(
        base64,
        {
          folder,
          resource_type: finalResourceType as "image" | "video" | "raw" | "auto",
          allowed_formats: isPdf ? ["pdf"] : ["jpg", "jpeg", "png", "gif", "webp"],
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload error:", error);
            reject(error);
          }
          else resolve(result);
        }
      );
    });

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      pages: result.pages, // For PDFs
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}

// Handle PDF page extraction
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { publicId, totalPages } = await request.json();

    if (!publicId || !totalPages) {
      return NextResponse.json(
        { error: "publicId and totalPages are required" },
        { status: 400 }
      );
    }

    // Generate URLs for each page of the PDF
    const pageUrls = [];
    for (let i = 1; i <= totalPages; i++) {
      const url = cloudinary.url(publicId, {
        format: "jpg",
        page: i,
        quality: "auto:good",
        fetch_format: "auto",
      });
      pageUrls.push({
        pageNumber: i,
        imageUrl: url,
      });
    }

    return NextResponse.json({
      success: true,
      pages: pageUrls,
    });
  } catch (error) {
    console.error("Error extracting PDF pages:", error);
    return NextResponse.json(
      { error: "Failed to extract PDF pages" },
      { status: 500 }
    );
  }
}
