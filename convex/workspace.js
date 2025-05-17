import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const CreateWorkspace = mutation({
    args: {
        messages: v.any(),
        userId: v.id("users")
    },
    handler: async (ctx, args) => {
        const workspaceId = await ctx.db.insert("workspace", {
            messages: args.messages,
            userId: args.userId
        })
        return workspaceId;
    }
})

export const GetWorkspace = query({
    args: {
        workspaceId: v.id("workspace")
    },
    handler: async (ctx, args) => {
        const result = await ctx.db.get(args.workspaceId);
        return result;
    }
})

export const GetAllWorkspace = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const result = await ctx.db
            .query("workspace")
            .filter((q) => q.eq(q.field("userId"), args.userId))
            .collect();

        return result;
    },
});

export const UpdateMessages = mutation({
    args: {
        workspaceId: v.id("workspace"),
        messages: v.any()
    },
    handler: async (ctx, args) => {
        const result = await ctx.db.patch(args.workspaceId, {
            messages: args.messages
        })
        return result;
    }
})

