interface LogoProps {
    width?: number;
    height?: number;
    className?: string;
}

export const Logo = ({ width = 40, height = 40, className = "" }: LogoProps) => {
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 512 512"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <rect width="512" height="512" rx="110" fill="black" />
            <path fill="white" d="M285.6,128.8V88H226.4v40.8c-36,5.6-59.2,28-59.2,64.8c0,42.4,32.8,59.2,74.4,68l17.6,4c28,6.4,33.6,15.2,33.6,29.6c0,16.8-14.4,27.2-39.2,27.2c-27.2,0-40.8-15.2-43.2-36h-59.2c3.2,40,29.6,71.2,75.2,78.4V408h59.2V364.8c42.4-4,68.8-29.6,68.8-72c0-38.4-23.2-61.6-69.6-70.4l-20.8-4c-26.4-5.6-32-15.2-32-28c0-13.6,12-23.2,36-23.2c24,0,36,12,38.4,28.8h56.8c-2.4-36.8-26.4-61.6-63.2-67.2Z" />
        </svg>
    );
};
