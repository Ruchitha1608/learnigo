import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CustomToolTipProps
  extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
  text: string;
  disabled?: boolean;
}

export const CustomTooltip: React.FC<CustomToolTipProps> = ({
  children,
  text,
  disabled,
  ...props
}) => {
  return (
    <>
      {!disabled ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            <TooltipContent>
              <p className="text-xs" {...props}>
                {text}
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        children
      )}
    </>
  );
};
