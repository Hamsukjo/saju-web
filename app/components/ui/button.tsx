import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-base font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    {
        variants: {
            variant: {
                default: "bg-brand-blue text-white hover:bg-brand-blue/90",
                secondary: "bg-bg-base text-text-secondary hover:bg-bg-base/80",
                outline: "border border-border bg-bg-surface hover:bg-bg-base hover:text-text-primary",
                ghost: "hover:bg-bg-base hover:text-text-primary",
                link: "text-brand-blue underline-offset-4 hover:underline",
                kakao: "bg-brand-kakao text-[#191919] hover:bg-brand-kakao/90",
                naver: "bg-brand-naver text-white hover:bg-brand-naver/90",
            },
            size: {
                default: "h-14 px-4 py-2",
                sm: "h-10 rounded-lg px-3",
                lg: "h-16 rounded-2xl px-8 text-lg",
                icon: "h-10 w-10",
            },
            fullWidth: {
                true: "w-full",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
            fullWidth: false,
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, fullWidth, ...props }, ref) => {
        return (
            <button
                className={cn(buttonVariants({ variant, size, fullWidth, className }))}
                ref={ref}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";

export { Button, buttonVariants };
