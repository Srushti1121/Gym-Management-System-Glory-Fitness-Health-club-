"use client";
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { getFirstError, validateEmail, validateRequired } from "@/lib/validation";
export default function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const router = useRouter();
    function validateForm(data = { email, password }) {
        const errors = {
            email: validateEmail(data.email),
            password: validateRequired(data.password, "Password"),
        };
        setFieldErrors(errors);
        return errors;
    }
    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        const errors = validateForm();
        const firstError = getFirstError(errors);
        if (firstError) {
            setError(firstError);
            return;
        }
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            // Check if user is admin in Firestore
            const userDoc = await getDoc(doc(db, "users", user.uid));
            const userData = userDoc.data();
            if (userData?.role === "admin") {
                router.push("/dashboard");
            }
            else {
                setError("Access denied. Not an admin.");
                await auth.signOut();
            }
        }
        catch (err) {
            setError("Invalid email or password.");
        }
    };
    return (<div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <div className="bg-gray-900 p-8 rounded-xl w-96 space-y-4">
        <h1 className="text-2xl font-bold text-orange-500">Admin Login</h1>
        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div>
            <input type="email" placeholder="Admin Email" className="w-full p-3 rounded bg-gray-800 text-white" value={email} onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email)
                validateForm({ email: e.target.value, password });
        }}/>
            {fieldErrors.email && <p className="mt-1 text-sm text-red-500">{fieldErrors.email}</p>}
          </div>
          <div>
            <input type="password" placeholder="Password" className="w-full p-3 rounded bg-gray-800 text-white" value={password} onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password)
                validateForm({ email, password: e.target.value });
        }}/>
            {fieldErrors.password && <p className="mt-1 text-sm text-red-500">{fieldErrors.password}</p>}
          </div>
          <button type="submit" className="w-full bg-orange-500 text-white py-3 rounded font-bold hover:bg-orange-600">
            Login as Admin
          </button>
        </form>
      </div>
    </div>);
}
