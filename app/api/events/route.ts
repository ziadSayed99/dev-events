import connectDB from "@/lib/mongodb";
import { v2 as cloudinary } from "cloudinary";
import { NextRequest, NextResponse } from "next/server";
import Event from "@/database/event.model";

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const contentType = req.headers.get("content-type") || "";
        const isJson = contentType.includes("application/json");
        const isForm =
            contentType.includes("multipart/form-data") ||
            contentType.includes("application/x-www-form-urlencoded");

        let event: Record<string, unknown>;
        let formData: FormData | null = null;

        if (isJson) {
            try {
                event = await req.json();
            } catch {
                return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
            }
        } else if (isForm) {
            formData = await req.formData();
            event = Object.fromEntries(formData.entries());
        } else {
            return NextResponse.json(
                { message: "Unsupported Content-Type. Use application/json or form-data." },
                { status: 400 }
            );
        }

        if (!formData) {
            return NextResponse.json(
                { message: "Form data with an image file is required to create an event." },
                { status: 400 }
            );
        }

        const file = formData.get("image") as File | null;

        if (!file) return NextResponse.json({message:'Image File is required'}, {status:400})

        let tags = JSON.parse(formData.get('tags') as string);    
        let agenda = JSON.parse(formData.get('agenda') as string);    

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const uploadResult = await new Promise((resolve,reject)=>{
            cloudinary.uploader.upload_stream({resource_type:'image', folder:'DevEvent'}, (error,results)=>{
                if(error) return reject(error);
                resolve(results)
            }).end(buffer);
        })

        event.image = (uploadResult as {secure_url: string}).secure_url;

        const createdEvent = await Event.create({
            ...event,
            tags: tags,
            agenda: agenda,
        });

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