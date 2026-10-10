import { randomUUID } from "crypto";
import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectDB } from "@/lib/dbConfig";
import { rateLimit } from "@/lib/rateLimit";
import userModel from "@/models/userModel";

export const guestLoginEnabled = () => process.env.ENABLE_GUEST_LOGIN !== "false";

const providers = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    providers.push(
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        })
    );
}

if (guestLoginEnabled()) {
    providers.push(
        CredentialsProvider({
            id: "guest",
            name: "Guest",
            credentials: {},
            async authorize(_credentials, req) {
                const ip = (req?.headers?.["x-forwarded-for"] || "local").toString().split(",")[0].trim();
                if (!rateLimit(`guest:${ip}`, 15, 60 * 60 * 1000).ok) return null;

                await connectDB();
                const id = randomUUID().slice(0, 8);
                const user = await userModel.create({
                    name: `Guest ${id}`,
                    email: `guest-${id}@guest.ilyantra.local`,
                    picture: "/guest-avatar.svg",
                    isGuest: true,
                });
                return { id: user._id.toString(), name: user.name, email: user.email, image: user.picture };
            },
        })
    );
}

export const authOptions = {
    providers,
    session: { strategy: "jwt" },
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === "guest") return true;
            try {
                await connectDB();
                const existing = await userModel.findOne({ email: user.email });
                if (!existing) {
                    await userModel.create({ name: user.name, email: user.email, picture: user.image });
                }
                return true;
            } catch (error) {
                console.error("Error in signIn:", error);
                return false;
            }
        },
        async jwt({ token, user }) {
            if (user?.email) {
                await connectDB();
                const dbUser = await userModel.findOne({ email: user.email });
                if (dbUser) {
                    token.uid = dbUser._id.toString();
                    token.isGuest = !!dbUser.isGuest;
                }
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.uid;
                session.user.isGuest = !!token.isGuest;
            }
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
};

export async function getSessionUser() {
    const session = await getServerSession(authOptions);
    return session?.user?.id ? session.user : null;
}
