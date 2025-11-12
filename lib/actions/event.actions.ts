'use server';
import Event from "@/database/event.model";
import connectDB from "../mongodb";
import { Types } from "mongoose";

type SimilarEventQuery = {
    _id: Types.ObjectId;
    title: string;
    image: string;
    slug: string;
    location: string;
    date: string;
    time: string;
};

export type SimilarEvent = Omit<SimilarEventQuery, "_id"> & { _id: string };

export const getSimilarEventsBySlug = async (slug: string): Promise<SimilarEvent[]> => {
    try {
        await connectDB();

        const event = await Event.findOne({ slug }).select("tags _id");

        if (!event) {
            return [];
        }

        const similarEvents = await Event.find({
            _id: { $ne: event._id },
            tags: { $in: event.tags },
        })
            .select("title image slug location date time")
            .lean<SimilarEventQuery[]>();

        return similarEvents.map(({ _id, ...rest }) => ({
            ...rest,
            _id: _id.toString(),
        }));
    } catch (e) {
        return [];
    }
};