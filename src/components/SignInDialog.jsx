import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, } from "@/components/ui/dialog"
import userContext from "@/context/userContext"
import { useGoogleLogin } from "@react-oauth/google"
import axios from "axios"
import { useMutation } from "convex/react"
import Image from "next/image"
import { useContext } from "react"
import { api } from "../../convex/_generated/api"
import uuid4 from "uuid4"

const SignInDialog = ({ openDialog, closeDialog }) => {
    const { userDetail, setUserDetail } = useContext(userContext);
    const createUser = useMutation(api.users.createUser);

    const GoogleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            const userInfo = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
                headers: { Authorization: 'Bearer ' + tokenResponse?.access_token }
            })

            const user = {
                name: userInfo.data.name,
                email: userInfo.data.email,
                picture: userInfo.data.picture,
                uid: uuid4()
            }

            await createUser(user); // Strored in Convex DB
            localStorage.setItem("user", JSON.stringify(user)) // // Strored in LocalStorage

            setUserDetail(user);
            closeDialog(true)
        }
    })

    return (
        <Dialog open={openDialog} onOpenChange={closeDialog}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle></DialogTitle>
                    <DialogDescription>
                        <div className="flex flex-col items-center justify-center gap-3">
                            <h2 className="flex gap-1 items-center justify-center font-bold text-2xl text-center text-white">Continue With <Image src={"/logo_text.png"} width={120} height={50} alt="" /></h2>
                            <p className="text-center">To use GenStack you must log into an existing account or create one.</p>
                            <button onClick={GoogleLogin}
                                className="mt-2 text-white bg-blue-600 hover:bg-blue-700 text-[13px] px-3 py-1 rounded-sm -tracking-[0.2px] font-semibold">
                                Sign in with Google
                            </button>
                            <p className=" text-center mt-2">By using GenStack, you agree to the collection of usage data for analytics.</p>
                        </div>
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    )
}

export default SignInDialog