// Decorative, fictional coastline for the local preview.
export function Coast() {
  return (
    <svg
      className="aspect-[3/2] w-full rounded-card md:aspect-[6/5]"
      viewBox="0 0 600 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <path
          id="pine"
          d="M0 0l-8 27 4-2-10 22 7-3-11 23 10-3-13 22 19-4v13h5V82l17 3-11-22 9 4-12-24 8 5-11-24 5 4z"
        />
        <path id="gull" d="M0 0q10-2 17 6 4-10 17-12-10 4-16 17Q11 2 0 0" />
      </defs>
      <path fill="#f5e7cf" d="M0 0h600v500H0z" />
      <circle fill="#eda966" cx="383" cy="160" r="78" />
      <path
        fill="#fff4df"
        d="M0 105h61q20-24 44-10 35-42 74 3 21-5 39 7h67v3H0zM425 137h52q18-15 35-11 25-27 50-11 14-12 38-10v34H425z"
      />
      <g fill="#245060">
        <use href="#gull" transform="translate(233 78) rotate(-8)" />
        <use href="#gull" transform="translate(193 121) scale(.6) rotate(10)" />
        <use href="#gull" transform="translate(266 112) scale(.72)" />
      </g>
      <path
        fill="#b6d0c4"
        d="M0 204l83-38 17 1 26-10 65 37 27-5 21 8 50-16 29 10 32 2 38 20 74-40 84-10 54-21v182H0z"
      />
      <path
        fill="#76aaa8"
        d="M0 149l36 10 39 25 65 17 47 30 28 6 48 30 120-34 31-4 23-14 46-11 48-26 69-12v133H0z"
      />
      <path
        fill="#40888b"
        d="M0 181l72 26 40 26 49 8 30 20 62 14 61 6 104-27 27-16 48-9 107-48v129H0z"
      />
      <path fill="#8ecac3" d="M0 270h600v230H0z" />
      <path
        fill="#549fa2"
        d="M0 315l270-12-124 13 328-4-152 15 278-11v184H0z"
      />
      <path fill="#257685" d="M0 392l327-27-99 17 372-30v148H0z" />
      <path fill="#21627a" d="M0 489l312-48-32 15 320-35v79H0z" />
      <path
        fill="#f7e3b6"
        d="M312 271h121l-64 5 57 3-39 4 56 4-106 2 33-5-67-3 65-5zM349 298l77-4-36 6zM311 307l102-5 44 4zM336 321l78-6 30 4zM308 347l125-8-37 7z"
      />
      <path fill="#165669" d="M600 204l-25 18-18 4-18 26-41 8-30 19h132z" />
      <g fill="#165669">
        <use href="#pine" transform="translate(562 198) scale(.55)" />
        <use href="#pine" transform="translate(580 178) scale(.72)" />
        <use href="#pine" transform="translate(596 167) scale(.77)" />
      </g>
      <g stroke="#cae2d1" strokeWidth="2" strokeLinecap="round">
        <path d="M228 296h41m196 1h56m-319 36h93m205-3h40m-106 72h37m-233-2h81m-59-42h35m191 26h58m-216 6h38m11 35h36" />
      </g>
      <path fill="#fffbec" d="M385 235v126h-63q40-53 63-126m7 33 42 93h-42z" />
      <path fill="#efd0a7" d="M385 235q-8 68-63 126 40-53 63-126" />
      <path fill="#123d54" d="M315 366h135l-22 12H328z" />
      <path fill="#98c8be" d="M331 383h106l-60 5 33 4-62 6 24-6z" />
      <path
        fill="#145061"
        d="M0 229l52 40 55 13 30 32 72 17 54 37-129 4L0 349z"
      />
      <g fill="#145061">
        {[12, 44, 69, 82, 116, 132, 153, 176, 201].map((x, i) => (
          <use
            key={x}
            href="#pine"
            transform={`translate(${x} ${153 + i * 20}) scale(${1.32 - i * 0.126})`}
          />
        ))}
      </g>
      <path
        fill="#10394f"
        d="M0 305l62 26 46 33 40 12 23 30 40 10 27 30 78 20 61 34H0z"
      />
      <g fill="#10394f">
        <use href="#pine" transform="translate(32 165) scale(2.4)" />
        <use href="#pine" transform="translate(95 250) scale(1.7)" />
        <use href="#pine" transform="translate(147 322) scale(1.1)" />
        <use href="#pine" transform="translate(191 367) scale(.84)" />
      </g>
    </svg>
  );
}
