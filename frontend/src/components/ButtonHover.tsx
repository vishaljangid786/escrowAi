export default function ButtonHover({
  label,
  onClick,
  pulse = false,
  primary,
  text='white',
}: {
  label: string;
  onClick?: () => void;
  pulse: boolean;
  primary:string;
  text?:string;
}) {
  return (
    <>
      <style>{`
                @keyframes shine {
                    0% {
                        background-position: 0% 50%;
                    }
            
                    50% {
                        background-position: 100% 50%;
                    }
            
                    100% {
                        background-position: 0% 50%;
                    }
                }
                .button-bg:hover{
                    cursor: pointer;
                     background: conic-gradient(from 0deg, #00F5FF, #000, #000, #00F5FF, #000, #000, #000, #00F5FF);
                    background-size: 300% 300%;
                    animation: shine 6s ease-out infinite;
                }
            `}</style>
      <div className="button-bg rounded-full p-0.5 hover:scale-105 transition duration-300 active:scale-100">
        <button
          onClick={onClick}
          className={`px-4 flex gap-2 items-center justify-center text-sm py-1 text-${text} rounded-full font-medium bg-${primary}`}
        >
          {pulse && (
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          )}
          {label}
        </button>
      </div>
    </>
  );
}
