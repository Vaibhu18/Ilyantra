import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createUser = mutation({
    args: {
        name: v.string(),
        email: v.string(),
        picture: v.string(),
        uid: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .filter((q) => q.eq(q.field("email"), args.email))
            .collect();
        if (user?.length == 0) {
            const result = await ctx.db.insert("users", {
                name: args.name,
                email: args.email,
                picture: args.picture,
                uid: args.name,
                token: 50000
            });
            console.log("New User Created : ", result);
        }
    }
})

export const getUser = query({
    args: {
        email: v.string()
    },
    handler: async (ctx, args) => {
        const result = await ctx.db
            .query("users")
            .filter((q) => q.eq(q.field("email"), args.email))
            .collect();
        return result[0];
    }
})