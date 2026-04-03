import Image from "next/image";
import React from "react";

interface EmptyScreenComponentProps {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}
const EmptyScreenComponent = ({
  icon,
  title,
  description,
  action,
}: EmptyScreenComponentProps) => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4">
      <div className="flex w-full max-w-[500px] flex-col gap-4 text-center">
        {icon ? (
          <div className="flex justify-center">{icon}</div>
        ) : (
          <Image
            src="/folder-x.svg"
            alt="folder-x"
            sizes="100vh"
            height={100}
            width={100}
            className="mx-auto h-28 w-28 rotate-45"
          />
        )}
        <div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
        </div>
        {action && <div className="flex justify-center">{action}</div>}
      </div>
    </div>
  );
};

export default EmptyScreenComponent;
