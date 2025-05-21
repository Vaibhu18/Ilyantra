import { connectDB } from '@/lib/dbConfig';
import userModel from '@/models/userModel';
import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

// Define the authOptions here
export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
    ],
    callbacks: {
        async signIn({ user }) {
            try {
                await connectDB();
                const existingUser = await userModel.findOne({ email: user.email });

                if (!existingUser) {
                    await userModel.create({
                        name: user.name,
                        email: user.email,
                        picture: user.image,
                    });
                }

                return true;
            } catch (error) {
                console.error('Error in signIn:', error);
                return false;
            }
        },
        async session({ session }) {
            await connectDB();
            const userInDb = await userModel.findOne({ email: session.user.email });
            session.user.id = userInDb._id.toString();
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
};

// Pass authOptions into NextAuth handler
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
