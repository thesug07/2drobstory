import { forwardRef } from 'react';
import { CharacterColors } from '../data/maxSpec';

export type CharacterView = 'front' | 'side' | 'back';
export type CharacterExpression = 'neutral' | 'happy' | 'surprised' | 'wink' | 'determined';
export type CharacterPose = 'stand' | 'wave' | 'hips';

interface MaxVectorCharacterProps {
  colors: CharacterColors;
  view?: CharacterView;
  expression?: CharacterExpression;
  pose?: CharacterPose;
  strokeWidth?: number;
  showGuides?: boolean;
  className?: string;
}

/**
 * Crisp, original flat 2D Roblox-inspired vector rig of Max.
 * Uses pure flat fills, bold rounded black ink outlines, and zero gradients.
 */
export const MaxVectorCharacter = forwardRef<SVGSVGElement, MaxVectorCharacterProps>(
  function MaxVectorCharacter(
    {
      colors,
      view = 'front',
      expression = 'neutral',
      pose = 'stand',
      strokeWidth = 8,
      showGuides = false,
      className = '',
    },
    ref
  ) {
    const sw = strokeWidth;
    const strokeProps = {
      stroke: colors.ink,
      strokeWidth: sw,
      strokeLinejoin: 'round' as const,
      strokeLinecap: 'round' as const,
    };

    const renderFace = () => {
      if (view === 'back') return null;

      if (view === 'side') {
        return (
          <g>
            {/* Side eyebrow */}
            <path
              d={
                expression === 'determined'
                  ? 'M296 205 Q318 206 334 218'
                  : expression === 'surprised'
                  ? 'M296 196 Q316 184 334 196'
                  : 'M296 205 Q316 196 334 205'
              }
              fill={colors.hair}
              stroke={colors.ink}
              strokeWidth={sw * 0.65}
              strokeLinecap="round"
            />
            {/* Side eye */}
            {expression === 'wink' ? (
              <path
                d="M298 238 Q316 226 332 238"
                fill="none"
                stroke={colors.ink}
                strokeWidth={sw * 0.85}
                strokeLinecap="round"
              />
            ) : (
              <g>
                <ellipse
                  cx="315"
                  cy="238"
                  rx="20"
                  ry={expression === 'surprised' ? '26' : '22'}
                  fill="#FFFFFF"
                  stroke={colors.ink}
                  strokeWidth={sw * 0.72}
                />
                <ellipse cx="321" cy="239" rx="11" ry="13" fill={colors.iris} />
                <circle cx="323" cy="239" r="5.5" fill={colors.ink} />
                <circle cx="316" cy="232" r="4" fill="#FFFFFF" />
              </g>
            )}
            {/* Simple cartoon nose tick */}
            <path
              d="M342 258 Q350 264 342 271"
              fill="none"
              stroke={colors.ink}
              strokeWidth={sw * 0.55}
              strokeLinecap="round"
            />
            {/* Mouth */}
            {expression === 'happy' ? (
              <path
                d="M312 288 Q330 306 341 286 Z"
                fill="#C44536"
                stroke={colors.ink}
                strokeWidth={sw * 0.6}
                strokeLinejoin="round"
              />
            ) : expression === 'surprised' ? (
              <ellipse
                cx="328"
                cy="294"
                rx="10"
                ry="13"
                fill="#C44536"
                stroke={colors.ink}
                strokeWidth={sw * 0.6}
              />
            ) : (
              <path
                d={
                  expression === 'determined'
                    ? 'M316 293 Q330 290 340 289'
                    : 'M314 290 Q328 300 340 289'
                }
                fill="none"
                stroke={colors.ink}
                strokeWidth={sw * 0.65}
                strokeLinecap="round"
              />
            )}
          </g>
        );
      }

      // FRONT VIEW FACE
      const eyeRy = expression === 'surprised' ? 27 : 23;
      return (
        <g>
          {/* Eyebrows */}
          {expression === 'determined' ? (
            <>
              <path
                d="M196 201 Q224 203 242 214 L238 224 Q218 214 196 213 Z"
                fill={colors.hair}
                stroke={colors.ink}
                strokeWidth={sw * 0.55}
                strokeLinejoin="round"
              />
              <path
                d="M344 201 Q316 203 298 214 L302 224 Q322 214 344 213 Z"
                fill={colors.hair}
                stroke={colors.ink}
                strokeWidth={sw * 0.55}
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              <path
                d={
                  expression === 'surprised'
                    ? 'M198 193 Q220 180 242 193 L238 202 Q220 191 200 202 Z'
                    : 'M198 204 Q220 193 242 203 L238 213 Q220 204 201 213 Z'
                }
                fill={colors.hair}
                stroke={colors.ink}
                strokeWidth={sw * 0.52}
                strokeLinejoin="round"
              />
              <path
                d={
                  expression === 'surprised'
                    ? 'M298 193 Q320 180 342 193 L340 202 Q320 191 302 202 Z'
                    : 'M298 203 Q320 193 342 204 L339 213 Q320 204 302 213 Z'
                }
                fill={colors.hair}
                stroke={colors.ink}
                strokeWidth={sw * 0.52}
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Left Eye */}
          <g>
            <ellipse
              cx="222"
              cy="240"
              rx="25"
              ry={eyeRy}
              fill="#FFFFFF"
              stroke={colors.ink}
              strokeWidth={sw * 0.72}
            />
            <ellipse cx="225" cy="241" rx="14" ry="15" fill={colors.iris} />
            <circle cx="225" cy="241" r="7" fill={colors.ink} />
            <circle cx="217" cy="233" r="5" fill="#FFFFFF" />
          </g>

          {/* Right Eye */}
          {expression === 'wink' ? (
            <path
              d="M294 242 Q318 224 342 242"
              fill="none"
              stroke={colors.ink}
              strokeWidth={sw * 0.95}
              strokeLinecap="round"
            />
          ) : (
            <g>
              <ellipse
                cx="318"
                cy="240"
                rx="25"
                ry={eyeRy}
                fill="#FFFFFF"
                stroke={colors.ink}
                strokeWidth={sw * 0.72}
              />
              <ellipse cx="315" cy="241" rx="14" ry="15" fill={colors.iris} />
              <circle cx="315" cy="241" r="7" fill={colors.ink} />
              <circle cx="307" cy="233" r="5" fill="#FFFFFF" />
            </g>
          )}

          {/* Simple nose arc */}
          <path
            d="M259 266 Q270 274 281 266"
            fill="none"
            stroke={colors.ink}
            strokeWidth={sw * 0.58}
            strokeLinecap="round"
          />

          {/* Mouth */}
          {expression === 'happy' ? (
            <g>
              <path
                d="M236 289 Q270 326 304 289 Z"
                fill="#C44536"
                stroke={colors.ink}
                strokeWidth={sw * 0.65}
                strokeLinejoin="round"
              />
              <path
                d="M244 291 L296 291 L292 300 Q270 304 248 300 Z"
                fill="#FFFFFF"
                stroke="none"
              />
            </g>
          ) : expression === 'surprised' ? (
            <ellipse
              cx="270"
              cy="298"
              rx="15"
              ry="19"
              fill="#C44536"
              stroke={colors.ink}
              strokeWidth={sw * 0.65}
            />
          ) : expression === 'determined' ? (
            <path
              d="M246 297 Q270 292 296 291"
              fill="none"
              stroke={colors.ink}
              strokeWidth={sw * 0.7}
              strokeLinecap="round"
            />
          ) : (
            <g>
              <path
                d="M242 290 Q270 308 298 290"
                fill="none"
                stroke={colors.ink}
                strokeWidth={sw * 0.68}
                strokeLinecap="round"
              />
              <path
                d="M262 307 Q270 310 278 307"
                fill="none"
                stroke={colors.ink}
                strokeWidth={sw * 0.45}
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      );
    };

    const renderFrontBody = () => (
      <g>
        {/* Neck */}
        <rect x="242" y="316" width="56" height="44" fill={colors.skin} {...strokeProps} />

        {/* Sneakers */}
        {/* Left Sneaker */}
        <g>
          <path
            d="M150 874 Q150 822 192 822 L248 822 L248 898 Q195 908 150 896 Z"
            fill={colors.sneaker}
            {...strokeProps}
          />
          <path
            d="M150 882 Q198 894 248 884 L248 898 Q198 910 150 896 Z"
            fill={colors.sole}
            stroke={colors.ink}
            strokeWidth={sw * 0.7}
            strokeLinejoin="round"
          />
          <rect
            x="176"
            y="842"
            width="42"
            height="14"
            rx="7"
            fill={colors.sneaker}
            stroke={colors.ink}
            strokeWidth={sw * 0.55}
          />
        </g>

        {/* Right Sneaker */}
        <g>
          <path
            d="M292 822 L348 822 Q390 822 390 874 L390 896 Q345 908 292 898 Z"
            fill={colors.sneaker}
            {...strokeProps}
          />
          <path
            d="M292 884 Q342 894 390 882 L390 896 Q342 910 292 898 Z"
            fill={colors.sole}
            stroke={colors.ink}
            strokeWidth={sw * 0.7}
            strokeLinejoin="round"
          />
          <rect
            x="322"
            y="842"
            width="42"
            height="14"
            rx="7"
            fill={colors.sneaker}
            stroke={colors.ink}
            strokeWidth={sw * 0.55}
          />
        </g>

        {/* Pants (Straight Blocky Legs) */}
        <path
          d="M180 568 L360 568 L354 834 Q326 840 296 834 L282 632 L258 632 L244 834 Q214 840 186 834 Z"
          fill={colors.pants}
          {...strokeProps}
        />

        {/* Arms + Hands (Pose-dependent) */}
        {pose === 'stand' && (
          <>
            {/* Left Arm */}
            <g>
              <path
                d="M150 344 L110 538 L168 548 L194 420 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              {/* Cuff */}
              <path
                d="M114 522 L170 532 L166 554 L110 544 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              {/* Blocky Hand */}
              <path
                d="M116 552 L164 560 L168 604 Q168 622 154 624 L138 624 L136 598 L128 624 Q112 624 106 608 L108 584 Q102 586 98 574 Q96 562 116 552 Z"
                fill={colors.skin}
                {...strokeProps}
              />
            </g>
            {/* Right Arm */}
            <g>
              <path
                d="M390 344 L430 538 L372 548 L346 420 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              {/* Cuff */}
              <path
                d="M426 522 L370 532 L374 554 L430 544 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              {/* Blocky Hand */}
              <path
                d="M424 552 L376 560 L372 604 Q372 622 386 624 L402 624 L404 598 L412 624 Q428 624 434 608 L432 584 Q438 586 442 574 Q444 562 424 552 Z"
                fill={colors.skin}
                {...strokeProps}
              />
            </g>
          </>
        )}

        {pose === 'wave' && (
          <>
            {/* Left Arm Down */}
            <g>
              <path
                d="M150 344 L112 538 L170 548 L194 420 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              <path
                d="M116 522 L172 532 L168 554 L112 544 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              <path
                d="M118 552 L166 560 L170 604 Q170 622 154 624 L138 624 L136 598 L128 624 Q112 624 106 608 Z"
                fill={colors.skin}
                {...strokeProps}
              />
            </g>
            {/* Right Arm Raised Wave */}
            <g>
              <path
                d="M372 346 L432 318 L452 246 L402 232 L384 300 L356 382 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              <rect
                x="401"
                y="224"
                width="54"
                height="24"
                rx="6"
                transform="rotate(14 428 236)"
                fill={colors.hoodie}
                {...strokeProps}
              />
              {/* Waving Hand */}
              <path
                d="M412 222 L404 176 Q408 162 420 168 L426 196 L430 162 Q438 154 446 164 L446 194 L454 168 Q464 164 468 176 L462 218 Q476 212 478 224 Q478 238 456 244 L412 234 Z"
                fill={colors.skin}
                {...strokeProps}
              />
            </g>
          </>
        )}

        {pose === 'hips' && (
          <>
            {/* Left Arm Bent to Hip */}
            <g>
              <path
                d="M158 344 L92 444 L148 524 L196 492 L156 446 L186 394 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              <circle cx="176" cy="508" r="24" fill={colors.skin} {...strokeProps} />
            </g>
            {/* Right Arm Bent to Hip */}
            <g>
              <path
                d="M382 344 L448 444 L392 524 L344 492 L384 446 L354 394 Z"
                fill={colors.hoodie}
                {...strokeProps}
              />
              <circle cx="364" cy="508" r="24" fill={colors.skin} {...strokeProps} />
            </g>
          </>
        )}

        {/* Hoodie Torso */}
        <path
          d="M154 344 Q168 334 214 330 L326 330 Q372 334 386 344 L374 568 L166 568 Z"
          fill={colors.hoodie}
          {...strokeProps}
        />

        {/* Ribbed Waistband Hem */}
        <rect x="166" y="544" width="208" height="28" rx="6" fill={colors.hoodie} {...strokeProps} />

        {/* Front Kangaroo Pocket */}
        <path
          d="M214 470 L326 470 L344 544 L196 544 Z"
          fill={colors.hoodie}
          stroke={colors.ink}
          strokeWidth={sw * 0.72}
          strokeLinejoin="round"
        />

        {/* Folded Hood Collar */}
        <path
          d="M180 326 Q216 350 270 364 Q324 350 360 326 Q356 300 328 310 Q306 338 270 344 Q234 338 212 310 Q184 300 180 326 Z"
          fill={colors.hoodie}
          {...strokeProps}
        />

        {/* White Drawstrings */}
        <g>
          <rect
            x="240"
            y="354"
            width="12"
            height="72"
            rx="6"
            fill={colors.sneaker}
            stroke={colors.ink}
            strokeWidth={sw * 0.55}
          />
          <rect
            x="288"
            y="354"
            width="12"
            height="72"
            rx="6"
            fill={colors.sneaker}
            stroke={colors.ink}
            strokeWidth={sw * 0.55}
          />
        </g>

        {/* Square Blocky Head */}
        <rect x="174" y="138" width="192" height="190" rx="22" fill={colors.skin} {...strokeProps} />

        {/* Messy Chestnut Hair */}
        <path
          d="M174 226
             L160 194 L168 182 L144 176 L160 156 L142 138
             L174 128 L166 102 L196 106 L216 78 L236 96
             L276 66 L296 92 L338 82 L338 106 L376 104
             L364 134 L394 148 L374 166 L390 192 L366 196
             L364 226
             L356 176 L326 154 L318 176 L292 150 L282 174
             L248 148 L232 174 L208 152 L190 176 Z"
          fill={colors.hair}
          {...strokeProps}
        />

        {renderFace()}
      </g>
    );

    const renderSideBody = () => (
      <g>
        {/* Neck */}
        <rect x="244" y="316" width="52" height="44" fill={colors.skin} {...strokeProps} />

        {/* Sneaker (Side Profile) */}
        <g>
          <path
            d="M206 822 L288 822 Q346 824 366 868 L366 894 L206 894 Z"
            fill={colors.sneaker}
            {...strokeProps}
          />
          <rect
            x="206"
            y="876"
            width="160"
            height="18"
            rx="4"
            fill={colors.sole}
            stroke={colors.ink}
            strokeWidth={sw * 0.7}
            strokeLinejoin="round"
          />
          <rect
            x="278"
            y="838"
            width="36"
            height="12"
            rx="6"
            fill={colors.sneaker}
            stroke={colors.ink}
            strokeWidth={sw * 0.55}
          />
        </g>

        {/* Straight Blocky Pants (Side) */}
        <rect x="218" y="566" width="96" height="268" fill={colors.pants} {...strokeProps} />

        {/* Hoodie Torso (Side) */}
        <path
          d="M204 334 L334 334 L334 568 L204 568 Z"
          fill={colors.hoodie}
          {...strokeProps}
        />
        {/* Waistband Hem */}
        <rect x="204" y="544" width="130" height="28" rx="6" fill={colors.hoodie} {...strokeProps} />

        {/* Side Kangaroo Pocket edge */}
        <path
          d="M300 470 L334 470 L334 544 L290 544 Z"
          fill={colors.hoodie}
          stroke={colors.ink}
          strokeWidth={sw * 0.65}
          strokeLinejoin="round"
        />

        {/* Folded Hood at Back (Side) */}
        <path
          d="M214 332 Q166 334 166 364 Q166 392 214 398 L244 332 Z"
          fill={colors.hoodie}
          {...strokeProps}
        />

        {/* Side Drawstring */}
        <rect
          x="306"
          y="356"
          width="11"
          height="66"
          rx="5.5"
          fill={colors.sneaker}
          stroke={colors.ink}
          strokeWidth={sw * 0.52}
        />

        {/* Arm (Side) */}
        <g>
          <path
            d="M238 352 L292 352 L296 544 L238 544 Z"
            fill={colors.hoodie}
            {...strokeProps}
          />
          <rect x="238" y="520" width="58" height="26" rx="6" fill={colors.hoodie} {...strokeProps} />
          <path
            d="M244 550 L290 550 L292 606 Q286 624 268 624 Q248 624 244 606 Z"
            fill={colors.skin}
            {...strokeProps}
          />
        </g>

        {/* Blocky Head (Side) */}
        <rect x="184" y="138" width="166" height="190" rx="22" fill={colors.skin} {...strokeProps} />

        {/* Messy Hair (Side) */}
        <path
          d="M180 264
             L156 244 L172 222 L148 202 L166 178 L148 150
             L178 134 L174 104 L208 106 L232 76 L256 96
             L292 70 L314 96 L354 92 L352 128 L374 146
             L346 164 L322 152 L298 166 L262 154 L262 216
             L238 228 L234 264 Z"
          fill={colors.hair}
          {...strokeProps}
        />

        {renderFace()}
      </g>
    );

    const renderBackBody = () => (
      <g>
        {/* Neck */}
        <rect x="242" y="316" width="56" height="44" fill={colors.skin} {...strokeProps} />

        {/* Sneaker Heels */}
        <g>
          <path
            d="M180 830 L250 830 L250 896 L180 896 Z"
            fill={colors.sneaker}
            {...strokeProps}
          />
          <rect
            x="180"
            y="878"
            width="70"
            height="18"
            fill={colors.sole}
            stroke={colors.ink}
            strokeWidth={sw * 0.7}
          />
        </g>
        <g>
          <path
            d="M290 830 L360 830 L360 896 L290 896 Z"
            fill={colors.sneaker}
            {...strokeProps}
          />
          <rect
            x="290"
            y="878"
            width="70"
            height="18"
            fill={colors.sole}
            stroke={colors.ink}
            strokeWidth={sw * 0.7}
          />
        </g>

        {/* Pants (Back) */}
        <path
          d="M180 568 L360 568 L354 834 Q326 840 296 834 L282 632 L258 632 L244 834 Q214 840 186 834 Z"
          fill={colors.pants}
          {...strokeProps}
        />

        {/* Arms (Back) */}
        <g>
          <path
            d="M150 344 L110 538 L168 548 L194 420 Z"
            fill={colors.hoodie}
            {...strokeProps}
          />
          <path
            d="M114 522 L170 532 L166 554 L110 544 Z"
            fill={colors.hoodie}
            {...strokeProps}
          />
          <path
            d="M116 552 L164 560 L168 604 Q168 622 154 624 L138 624 L136 598 L128 624 Q112 624 106 608 Z"
            fill={colors.skin}
            {...strokeProps}
          />
        </g>
        <g>
          <path
            d="M390 344 L430 538 L372 548 L346 420 Z"
            fill={colors.hoodie}
            {...strokeProps}
          />
          <path
            d="M426 522 L370 532 L374 554 L430 544 Z"
            fill={colors.hoodie}
            {...strokeProps}
          />
          <path
            d="M424 552 L376 560 L372 604 Q372 622 386 624 L402 624 L404 598 L412 624 Q428 624 434 608 Z"
            fill={colors.skin}
            {...strokeProps}
          />
        </g>

        {/* Hoodie Torso (Back) */}
        <path
          d="M154 344 Q168 334 214 330 L326 330 Q372 334 386 344 L374 568 L166 568 Z"
          fill={colors.hoodie}
          {...strokeProps}
        />
        <rect x="166" y="544" width="208" height="28" rx="6" fill={colors.hoodie} {...strokeProps} />

        {/* Draped Back Hood */}
        <path
          d="M196 322 Q270 310 344 322 Q358 386 270 404 Q182 386 196 322 Z"
          fill={colors.hoodie}
          {...strokeProps}
        />
        <path
          d="M270 326 L270 398"
          fill="none"
          stroke={colors.ink}
          strokeWidth={sw * 0.65}
          strokeLinecap="round"
        />

        {/* Head Base (Back) */}
        <rect x="174" y="138" width="192" height="190" rx="22" fill={colors.skin} {...strokeProps} />

        {/* Full Back Messy Hair */}
        <path
          d="M174 282
             L162 246 L172 222 L152 198 L168 176 L146 154
             L174 134 L168 102 L202 104 L222 76 L242 96
             L276 66 L300 92 L342 82 L340 108 L378 108
             L364 138 L392 158 L372 180 L388 214 L366 236
             L368 282
             Q324 300 270 296 Q216 300 174 282 Z"
          fill={colors.hair}
          {...strokeProps}
        />
      </g>
    );

    const renderGuides = () => {
      if (!showGuides) return null;
      const levels = [
        { y: 66, label: '0H' },
        { y: 326, label: '1H' },
        { y: 568, label: '2H' },
        { y: 740, label: '3H' },
        { y: 900, label: '4H' },
      ];
      return (
        <g pointerEvents="none">
          <line
            x1="270"
            y1="30"
            x2="270"
            y2="930"
            stroke="#2563EB"
            strokeWidth="2"
            strokeDasharray="10 8"
            opacity="0.55"
          />
          {levels.map((lvl) => (
            <g key={lvl.label}>
              <line
                x1="24"
                y1={lvl.y}
                x2="516"
                y2={lvl.y}
                stroke="#141414"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                opacity="0.28"
              />
              <text
                x="30"
                y={lvl.y - 6}
                fill="#525252"
                fontSize="16"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="500"
              >
                {lvl.label}
              </text>
            </g>
          ))}
        </g>
      );
    };

    return (
      <svg
        ref={ref}
        viewBox="0 0 540 960"
        className={className}
        role="img"
        aria-label={`Max flat 2D vector avatar — ${view} view, ${expression} expression`}
      >
        <rect width="540" height="960" fill="#FFFFFF" />
        {renderGuides()}
        {view === 'front' && renderFrontBody()}
        {view === 'side' && renderSideBody()}
        {view === 'back' && renderBackBody()}
      </svg>
    );
  }
);
