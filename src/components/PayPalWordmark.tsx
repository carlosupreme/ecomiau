export function PayPalWordmark({ className = 'h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 116 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="PayPal"
      role="img"
    >
      {/* Interlocking P monogram */}
      <path
        d="M8.6 3.2h6.8c3.6 0 5.7 1.8 5.1 5.2-.7 4.1-3.4 6.1-7.4 6.1h-2.2l-1.1 6.7H5.5L8.6 3.2Z"
        fill="#003087"
      />
      <path
        d="M12.4 7.4h5.7c3 0 4.8 1.5 4.3 4.4-.6 3.5-2.9 5.3-6.3 5.3h-1.8l-.9 5.7H9.8l2.6-15.4Z"
        fill="#0070BA"
        fillOpacity="0.92"
      />
      {/* Pay */}
      <text
        x="28"
        y="20.5"
        fill="#003087"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="800"
        fontStyle="italic"
        fontSize="19"
        letterSpacing="-0.5"
      >
        Pay
      </text>
      {/* Pal */}
      <text
        x="63"
        y="20.5"
        fill="#0070BA"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="800"
        fontStyle="italic"
        fontSize="19"
        letterSpacing="-0.5"
      >
        Pal
      </text>
    </svg>
  )
}
