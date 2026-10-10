import Image from "next/image";
import { LuUser } from "react-icons/lu";

const Avatar = ({ user, size = 28, className = "" }) => {
    if (!user?.image) {
        return (
            <span
                style={{ width: size, height: size }}
                className={`inline-flex items-center justify-center rounded-full bg-white/15 ${className}`}
            >
                <LuUser size={size * 0.55} />
            </span>
        );
    }
    return (
        <Image
            src={user.image}
            width={size}
            height={size}
            alt={user.name ? `${user.name} avatar` : "avatar"}
            title={user.email}
            style={{ width: size, height: size }}
            className={`rounded-full bg-white object-cover ${className}`}
        />
    );
};

export default Avatar;
