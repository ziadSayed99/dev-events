import connectDB from "@/lib/mongodb";
import { v2 as cloudinary } from "cloudinary";
import { NextRequest, NextResponse } from "next/server";
import Event from "@/database/event.model";

export async function POST(req:NextRequest) {
    try{
        await connectDB();
        const contentType = req.headers.get("content-type") || "";
        const formData = await req.formData();
        let event: Record<string, unknown>;

        // Accept both JSON (application/json) and form data (multipart/x-www-form-urlencoded)
        if (contentType.includes("application/json")) {
            try {
                event = await req.json();
            } catch {
                return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
            }
        } else if (
            contentType.includes("multipart/form-data") ||
            contentType.includes("application/x-www-form-urlencoded")
        ) {
            event = Object.fromEntries(formData.entries());
        } else {
            return NextResponse.json(
                { message: "Unsupported Content-Type. Use application/json or form-data." },
                { status: 400 }
            );
        }

        const file = formData.get('image') as File;

        if (!file) return NextResponse.json({message:'Image File is required'}, {status:400})

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const uploadResult = await new Promise((resolve,reject)=>{
            cloudinary.uploader.upload_stream({resource_type:'image', folder:'DevEvent'}, (error,results)=>{
                if(error) return reject(error);
                resolve(results)
            }).end(buffer);
        })

        event.image = (uploadResult as {secure_url: string}).secure_url;

        const createdEvent = await Event.create(event);

        return NextResponse.json({message:"Event created successfully", event: createdEvent}, {status:201});
    }catch(e){
        console.log(e);
        return NextResponse.json({message:"Event Creation Failed", Error: e instanceof Error ? e.message : "Unknown"}, {status:400});
    }
    
}

export async function GET(req:NextRequest){
    try{
        await connectDB();
        const events = await Event.find().sort({createdAt: -1}); //new events will be shown at the top

        return NextResponse.json({message:"Event fetched successfully", events}, {status: 200})
    }catch(e){
        return NextResponse.json({message:'Event Fetching Failed', error:e},{status:500} );
    }
}

// a route that accepts a slug as input -> returns the event details