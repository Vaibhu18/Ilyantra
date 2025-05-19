import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { connectDB } from '@/config/dbConfig';
import userModel from '@/models/userModel';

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
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
};

// Pass authOptions into NextAuth handler
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
