/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
           
            {
                protocol: 'https',
                hostname: 'lh3.googleusercontent.com',
                pathname: '/**', 
            },
            {
                protocol: 'https',
                hostname: 'documents.iplt20.com',
                pathname: '/**', 
            },
        ],
    },
};

export default nextConfig;
