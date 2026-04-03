"use client";
const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="h-full w-full p-4">
      <div className="max-w-[1200px] w-full mx-auto h-full">{children}</div>
    </div>
  );
};

export default Layout;