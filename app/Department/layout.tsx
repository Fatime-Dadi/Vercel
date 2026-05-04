"use client";
import Navbar from "@/components/Department/Navbar";
import SideBar from "@/components/Department/Sidebar";


export default function RootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {

    return (
        <div className="flex min-h-screen w-full bg-slate-100">
            <SideBar />
            <div className="ml-auto flex w-full flex-col lg:w-[calc(100%-260px)]">
                <Navbar onSearch={() => {}} />
                {children}
            </div>
        </div>
    );
}
