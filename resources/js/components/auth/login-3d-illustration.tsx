import { cn } from '@/lib/utils';

type Login3DIllustrationProps = {
    className?: string;
};

export default function Login3DIllustration({
    className,
}: Login3DIllustrationProps) {
    return (
        <div
            className={cn(
                'relative aspect-[1.05/1] w-full max-w-[520px] [perspective:1400px]',
                className,
            )}
        >
            <div className="absolute inset-[10%_11%_12%_11%] rounded-[34px] bg-[radial-gradient(circle_at_top,rgba(255,248,235,0.55),rgba(255,255,255,0.04)_58%)] blur-2xl" />
            <div className="absolute top-[16%] left-[7%] h-20 w-20 [transform:translateZ(80px)_rotate(-18deg)] rounded-[28px] border border-white/30 bg-white/10 shadow-[0_18px_40px_rgba(3,7,18,0.28)] backdrop-blur-md" />
            <div className="absolute top-[12%] right-[8%] h-16 w-16 [transform:translateZ(110px)] rounded-full border border-[#c9f0ff]/30 bg-[#8fe6ff]/18 shadow-[0_12px_30px_rgba(96,206,255,0.24)] backdrop-blur-md" />
            <div className="absolute bottom-[10%] left-[10%] h-24 w-24 [transform:translateZ(70px)_rotate(12deg)] rounded-[32px] border border-[#ffe1bf]/25 bg-[#f6c27a]/12 shadow-[0_14px_35px_rgba(246,194,122,0.18)] backdrop-blur-md" />

            <svg
                viewBox="0 0 560 560"
                className="relative z-10 h-full w-full drop-shadow-[0_45px_70px_rgba(2,6,23,0.35)] [transform-style:preserve-3d]"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient
                        id="authFloor"
                        x1="280"
                        y1="406"
                        x2="280"
                        y2="520"
                    >
                        <stop stopColor="rgba(148,163,184,0.38)" />
                        <stop offset="1" stopColor="rgba(15,23,42,0.02)" />
                    </linearGradient>
                    <linearGradient
                        id="authCardFront"
                        x1="158"
                        y1="154"
                        x2="418"
                        y2="394"
                    >
                        <stop stopColor="#FFF9F0" />
                        <stop offset="1" stopColor="#E7DCCB" />
                    </linearGradient>
                    <linearGradient
                        id="authCardEdge"
                        x1="334"
                        y1="144"
                        x2="446"
                        y2="280"
                    >
                        <stop stopColor="#5C7CFA" />
                        <stop offset="1" stopColor="#1D3C8C" />
                    </linearGradient>
                    <linearGradient
                        id="authAccent"
                        x1="188"
                        y1="196"
                        x2="368"
                        y2="352"
                    >
                        <stop stopColor="#F7C97F" />
                        <stop offset="1" stopColor="#E88B5B" />
                    </linearGradient>
                    <linearGradient
                        id="authOrb"
                        x1="352"
                        y1="122"
                        x2="430"
                        y2="196"
                    >
                        <stop stopColor="#7FE7FF" />
                        <stop offset="1" stopColor="#2D8FBE" />
                    </linearGradient>
                </defs>

                <ellipse
                    cx="284"
                    cy="464"
                    rx="176"
                    ry="42"
                    fill="url(#authFloor)"
                    className="[transform:translateZ(-80px)]"
                />

                <g className="[transform:translateZ(40px)]">
                    <path
                        d="M176 144L334 120L450 196L290 224L176 144Z"
                        fill="#FFF7EB"
                        fillOpacity="0.72"
                    />
                    <path
                        d="M176 144V332L290 416V224L176 144Z"
                        fill="url(#authAccent)"
                        fillOpacity="0.94"
                    />
                    <path
                        d="M290 224V416L450 338V196L290 224Z"
                        fill="url(#authCardEdge)"
                    />
                    <path
                        d="M176 144L290 224V416L176 332V144Z"
                        fill="#F4BA75"
                        fillOpacity="0.55"
                    />
                    <path
                        d="M290 224L450 196V338L290 416V224Z"
                        fill="#284A9B"
                        fillOpacity="0.88"
                    />
                </g>

                <g className="[transform:translateZ(125px)]">
                    <path
                        d="M154 172C154 156.536 166.536 144 182 144H336C351.464 144 364 156.536 364 172V328C364 343.464 351.464 356 336 356H182C166.536 356 154 343.464 154 328V172Z"
                        fill="url(#authCardFront)"
                    />
                    <path
                        d="M154 176C154 158.327 168.327 144 186 144H338C352.359 144 364 155.641 364 170V196H154V176Z"
                        fill="#FFFFFF"
                        fillOpacity="0.9"
                    />
                    <circle cx="182" cy="170" r="7" fill="#D6C4A9" />
                    <circle cx="205" cy="170" r="7" fill="#E7DAC8" />
                    <circle cx="228" cy="170" r="7" fill="#F8FAFC" />
                    <rect
                        x="184"
                        y="218"
                        width="152"
                        height="18"
                        rx="9"
                        fill="#E8D8BC"
                    />
                    <rect
                        x="184"
                        y="252"
                        width="118"
                        height="14"
                        rx="7"
                        fill="#F0E6D8"
                    />
                    <rect
                        x="184"
                        y="286"
                        width="90"
                        height="14"
                        rx="7"
                        fill="#F0E6D8"
                    />
                    <path
                        d="M288 250C315.614 250 338 227.614 338 200C338 172.386 315.614 150 288 150C260.386 150 238 172.386 238 200C238 227.614 260.386 250 288 250Z"
                        fill="url(#authAccent)"
                        fillOpacity="0.95"
                    />
                    <path
                        d="M284 186C289.523 186 294 181.523 294 176C294 170.477 289.523 166 284 166C278.477 166 274 170.477 274 176C274 181.523 278.477 186 284 186Z"
                        fill="#FFF9F0"
                    />
                    <path
                        d="M270 208C270 196.954 278.954 188 290 188H296C307.046 188 316 196.954 316 208V222H270V208Z"
                        fill="#FFF9F0"
                    />
                    <rect
                        x="184"
                        y="320"
                        width="112"
                        height="20"
                        rx="10"
                        fill="#0F274A"
                        fillOpacity="0.88"
                    />
                </g>

                <g className="[transform:translateZ(170px)]">
                    <path
                        d="M352 118C352 101.431 365.431 88 382 88H414C430.569 88 444 101.431 444 118V150C444 166.569 430.569 180 414 180H382C365.431 180 352 166.569 352 150V118Z"
                        fill="url(#authOrb)"
                    />
                    <path
                        d="M390 110L401 132H423L405 145L412 167L390 154L368 167L375 145L357 132H379L390 110Z"
                        fill="#ECFEFF"
                    />
                </g>

                <g className="[transform:translateZ(150px)]">
                    <path
                        d="M118 294C118 280.745 128.745 270 142 270H194C207.255 270 218 280.745 218 294V346C218 359.255 207.255 370 194 370H142C128.745 370 118 359.255 118 346V294Z"
                        fill="#0F172A"
                        fillOpacity="0.9"
                    />
                    <rect
                        x="134"
                        y="292"
                        width="68"
                        height="10"
                        rx="5"
                        fill="#F8FAFC"
                        fillOpacity="0.82"
                    />
                    <rect
                        x="134"
                        y="314"
                        width="44"
                        height="9"
                        rx="4.5"
                        fill="#94A3B8"
                        fillOpacity="0.8"
                    />
                    <rect
                        x="134"
                        y="338"
                        width="52"
                        height="9"
                        rx="4.5"
                        fill="#94A3B8"
                        fillOpacity="0.55"
                    />
                </g>
            </svg>
        </div>
    );
}
