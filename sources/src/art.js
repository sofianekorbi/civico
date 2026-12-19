function vector(view, body, cls = 'art') {
  return (
    '<svg class="' +
    cls +
    '" viewBox="0 0 ' +
    view +
    '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">' +
    body +
    '</svg>'
  );
}
const marks = {
  flag: '<path d="M8 12Q20 3 34 10T59 9V46Q48 53 34 46T8 48Z" fill="#fff" stroke="#cddfff" stroke-width="2"/><path d="M8 12Q15 6 25 7V43Q16 42 8 48Z" fill="#2954ed"/><path d="M42 13Q50 15 59 9V46Q52 51 42 49Z" fill="#ff445c"/><path d="M9 40Q21 32 34 39T59 40V46Q48 53 34 46T9 48Z" fill="#163072" opacity=".1"/><path d="M7 10V58" stroke="#273f78" stroke-width="5"/><circle cx="7" cy="8" r="4" fill="#ffbd2a"/>',
  fire: '<path fill="#ff6636" d="M30 2Q27 15 15 24C-3 38 9 62 32 62S68 39 49 17Q49 24 43 26C44 15 37 6 30 2Z"/><path fill="#ff9832" d="M28 17C25 28 12 30 12 42A20 20 0 0040 60C51 55 54 43 46 35L40 39Z"/><path fill="#ffe34f" d="M32 60C18 60 17 46 26 39L27 45Q34 39 34 32C51 51 41 60 32 60"/>',
  star: '<path fill="#ed9612" stroke="#ed9612" stroke-width="5" d="M32 7L41 23 59 26 46 40 49 58 32 50 15 58 18 40 5 26 23 23Z"/><path fill="#ffca22" stroke="#ffca22" stroke-width="5" d="M32 4L41 21 59 23 46 37 49 55 32 47 15 55 18 37 5 23 23 21Z"/><path d="M32 10L25 26 13 27" stroke="#ffe980" stroke-width="5"/>',
  goal: '<circle cx="29" cy="35" r="26" fill="#ee3654"/><circle cx="29" cy="34" r="24" fill="#ff586c"/><circle cx="29" cy="34" r="16" stroke="white" stroke-width="6"/><circle cx="29" cy="34" r="6" fill="white"/><path d="M29 34L54 9" stroke="#224183" stroke-width="5"/><path fill="#2f81ff" d="M41 22V13L53 1V10H63L51 22Z"/>',
  book: '<path fill="#344bd5" d="M3 12Q3 9 7 10H55Q61 10 61 15V53Q61 57 57 56Q44 53 32 59Q19 53 6 56Q3 57 3 53Z"/><path fill="#62b2ff" d="M5 9Q19 5 32 13V53Q20 46 5 50Z"/><path fill="#3678f6" d="M59 9Q45 5 32 13V53Q44 46 59 50Z"/><path stroke="white" stroke-width="4" d="M12 20Q18 19 25 22M12 29Q18 28 25 31M52 20Q45 19 39 22M52 29Q45 28 39 31"/>',
  rev: '<g transform="rotate(-17 32 32)"><rect fill="#7e4ad7" x="5" y="7" width="38" height="45" rx="6"/></g><g transform="rotate(10 32 32)"><rect fill="#af83ff" stroke="#fff" stroke-width="2.5" x="17" y="7" width="39" height="50" rx="7"/><path fill="white" d="M39 14L24 35H34L32 50 49 28H39Z"/></g>',
  exam: '<rect x="9" y="7" width="46" height="54" rx="7" fill="#ff9325"/><rect x="15" y="13" width="34" height="41" rx="3" fill="#fffbec"/><rect x="21" y="4" rx="4" width="22" height="14" fill="#ffc32f"/><path d="M23 35L30 42 42 27" stroke="#16b787" stroke-width="6"/>',
  stats:
    '<rect x="5" y="31" width="15" height="26" rx="5" fill="#2b87f6"/><rect x="25" y="18" width="15" height="39" rx="5" fill="#00bf99"/><rect x="45" y="5" width="15" height="52" rx="5" fill="#ffb526"/>',
  heart:
    '<path fill="#ee395c" d="M32 58C-25 21 20 -9 32 16C44 -9 89 21 32 58Z"/><path fill="#ff6482" d="M32 52C-16 22 17 -7 32 16C44 -7 80 21 32 52Z"/><path d="M13 23Q14 17 20 16" stroke="#ffa8ba" stroke-width="5"/>',
  hall: '<path fill="#658cfa" d="M6 21L32 6 58 21V26H6Z"/><path stroke="#9ab7ff" stroke-width="8" d="M14 29V49M26 29V49M38 29V49M50 29V49"/><path stroke="#4e72e1" stroke-width="6" d="M8 51H56M5 57H59"/><circle cx="32" cy="17" r="4" fill="#fff"/>',
  scale:
    '<path stroke="#6540c9" stroke-width="5" d="M32 9V53M19 55H45M9 18L55 14"/><path stroke="#9066eb" stroke-width="3" d="M4 37L14 18 24 37M40 34L50 15 60 34"/><path d="M2 36H26A12 11 0 0 1 2 36M38 33H62A12 11 0 0 1 38 33" fill="#af83ff"/><circle cx="32" cy="16" r="5" fill="#ffc139"/>',
  globe:
    '<circle cx="32" cy="32" r="27" fill="#3e96fa"/><path fill="#36d2a3" d="M7 24Q8 16 19 9L26 9 25 16 32 19 31 26 22 28 25 34 34 34 40 40 33 49 30 56 25 51 26 45 18 39 19 33ZM43 9Q54 13 58 28L53 34 51 43 45 40 43 31 36 30 36 24 43 22 40 18Z"/><path d="M14 19Q19 12 26 12" stroke="white" opacity=".5" stroke-width="4"/>',
  home: '<rect fill="#ffbb49" x="10" y="26" width="44" height="31" rx="4"/><path fill="#ff6849" d="M3 28L29 7Q32 4 35 7L61 28Q64 33 57 33L32 14 7 33Q0 33 3 28Z"/><rect x="24" y="36" width="16" height="21" rx="2" fill="white"/>',
  cup: '<path d="M19 14H5Q5 37 21 34M45 14H59Q59 37 43 34M32 41V52" stroke="#f6a013" stroke-width="6"/><path fill="#ffbd1b" d="M14 8H50V23C50 52 14 52 14 23Z"/><path fill="#ffdc4a" d="M14 8H42V23Q42 38 29 41Q14 38 14 23Z"/><path fill="#fff" d="M31 13L35 20 43 21 37 27 38 35 31 31 24 35 25 27 19 21 27 20Z"/><rect x="17" y="51" width="30" height="8" rx="3" fill="#ec9816"/>',
  bolt: '<path fill="#f59e16" stroke="#f59e16" stroke-width="5" d="M37 6L10 38H29L25 59 54 25H34Z"/><path fill="#ffcd28" stroke="#ffcd28" stroke-width="5" d="M37 4L10 35H29L25 56 54 22H34Z"/>',
};
const pic = (name, cls = 'art') => vector('64 64', marks[name], cls);
const sparkle = '<path d="M0 -11Q2 -1 9 0Q2 1 0 11Q-2 1 -9 0Q-2 -1 0 -11" fill="#ffca2b"/>';
function rooster(wink = false) {
  return vector(
    '220 238',
    `
 <ellipse cx="112" cy="225" rx="74" ry="9" fill="#2566ae" opacity=".18"/>
 <g stroke="#f39920" stroke-width="9"><path d="M84 190L80 218 66 221M80 218L86 223M130 190L137 219 150 221M137 219L130 223"/></g>
 <path fill="#2143b2" d="M142 180Q156 112 198 123Q221 135 203 157Q185 140 169 173Q200 135 215 165Q223 199 164 196Z"/>
 <path fill="#3c78f9" d="M149 165Q173 108 201 126Q209 133 204 144Q189 125 163 168Z"/>
 <path fill="#d6e7ff" d="M58 131Q4 90 7 116Q7 124 14 131Q3 145 29 154Q25 167 60 166Z"/>
 <path fill="#fff" d="M62 133Q2 76 7 114Q8 120 22 133Q0 124 15 143L37 152Q22 160 57 162Z"/>
 <path fill="#d3e4ff" d="M73 111C5 225 139 236 170 183L142 114Z"/>
 <path fill="#fff" d="M68 126Q37 174 66 195Q113 221 153 178L133 132Z"/>
 <path fill="#2466ed" d="M123 130Q170 125 183 110Q188 141 163 146Q186 145 195 161Q157 176 128 145Z"/>
 <path fill="#1541b9" d="M56 125Q77 150 148 125L143 148Q99 152 82 170Q66 161 56 125Z"/>
 <path fill="#2a81ff" d="M54 130Q87 150 144 128L144 139Q100 140 81 159Q65 153 54 130Z"/>
 <path fill="#d4e5fa" d="M53 62Q110 11 153 69Q164 80 164 103L174 110Q173 120 156 123L164 129C139 151 68 152 41 128Q31 120 40 107Q31 89 53 62Z"/>
 <path fill="#fff" d="M45 73C71 24 145 33 157 84Q161 100 159 106L167 110Q166 116 147 119L154 125Q119 144 67 135Q24 129 41 103Q37 88 45 73Z"/>
 <path fill="#f33b52" d="M74 50C45 32 65 6 86 26C76 -5 118 -4 113 29C136 3 161 37 122 53Q99 44 74 50Z"/>
 <path d="M94 15Q98 8 104 15M68 35Q67 29 75 30" stroke="#ff8391" stroke-width="5"/>
 <path d="M63 71Q69 66 76 70M109 68Q116 63 124 68" stroke="#213860" stroke-width="4"/>
 <ellipse cx="70" cy="88" rx="8.5" ry="12" fill="#132b54"/><circle cx="68" cy="84" r="3.4" fill="#fff"/>
 ${wink ? '<path d="M104 92Q113 78 124 91" stroke="#132b54" stroke-width="6"/>' : '<ellipse cx="114" cy="87" rx="8.5" ry="12" fill="#132b54"/><circle cx="112" cy="83" r="3.4" fill="#fff"/>'}
 <g fill="#ffabb3"><ellipse cx="54" cy="103" rx="9" ry="5"/><ellipse cx="132" cy="102" rx="10" ry="5"/></g>
 <path d="M77 104Q90 152 106 105Z" fill="#a62c3c"/><path fill="#ff705b" d="M84 119Q92 111 99 118Q91 133 84 119"/>
 <path d="M74 104Q88 85 107 103Q95 118 74 104Z" fill="#ff9b0d"/><path d="M74 103Q86 86 107 103Q88 110 74 103Z" fill="#ffd138"/>
 <path d="M144 151Q177 170 159 188Q152 192 149 185Q132 197 132 185Q118 189 124 169Z" fill="#ccdefa"/>
 <path d="M141 150Q176 165 158 182Q152 186 148 177Q135 194 133 179Q113 185 129 160Z" fill="#f9fcff"/>
 <path d="M91 180L98 187 105 180" stroke="#d5e8ff" stroke-width="4"/>
 `,
    'rooster',
  );
}
function scenery() {
  const house = (x, y, c, n) =>
    `<g transform="translate(${x} ${y})"><rect width="50" height="120" fill="${c}"/><path fill="#7797dc" d="M-3 0L5 -15H45L53 0Z"/><path d="M12 -13V-21M20 -13V-21" stroke="#7797dc" stroke-width="5"/>${Array.from({ length: n * 3 }, (_, i) => `<rect x="${7 + (i % 3) * 15}" y="${7 + Math.floor(i / 3) * 18}" width="6" height="10" rx="2" fill="#8ba8e3"/>`).join('')}</g>`;
  return vector(
    '480 290',
    `
 <path fill="#fff" opacity=".78" d="M90 91Q90 76 106 76Q119 45 145 68Q163 62 168 80Q190 76 193 91ZM303 102Q302 86 323 84Q325 65 347 69Q367 32 396 63Q420 64 420 86Q443 81 447 102ZM412 143Q421 118 441 131Q465 97 492 129V143Z"/>
 <path d="M30 224V188L48 176 61 186V164H83V190H106V162H124V171H155V145H176V166H193V153H212V172H263V149H277V130H302V145H370V172H480V260Z" fill="#99cbfd"/>
 <g fill="#698fd3" transform="translate(200 16)"><path fill-rule="evenodd" d="M-3 15H3Q6 132 60 216H37C19 166 -19 166 -37 216H-60Q-6 132 -3 15ZM0 80L-19 167H19Z"/><path d="M0 20V4M-6 20H6M-19 120H19M-37 169H37M-42 176H42" stroke="#698fd3" stroke-width="6"/><path d="M-12 125L20 166M12 125L-20 166" stroke="#698fd3" stroke-width="4"/></g>
 ${house(65, 211, '#dbeaff', 2)}${house(116, 190, '#ffebdb', 3)}${house(163, 214, '#dbedff', 2)}${house(377, 199, '#ffe7c7', 3)}${house(427, 173, '#fff2d7', 4)}
 <path d="M12 279Q18 237 64 240Q77 206 112 226Q129 193 160 227Q167 207 197 210Q260 198 345 246Q349 204 379 209Q391 178 423 202Q452 152 488 195V293H12Z" fill="#59c7a4"/>
 <path d="M20 290Q31 253 79 258Q92 219 118 245Q150 199 175 249Q214 228 235 255L354 261Q383 222 407 237Q435 189 467 225Q474 206 490 211V292Z" fill="#23b698"/>
 <path d="M0 299Q248 224 480 266V297Z" fill="#9ee278"/>
 <g transform="translate(120 134)">${sparkle}</g><g transform="translate(440 44) scale(1.3)">${sparkle}</g><g transform="translate(393 33) scale(.62)">${sparkle}</g>
 <g stroke="#fff" stroke-width="3"><path d="M137 32Q145 29 150 38Q154 28 163 29M243 69Q249 67 252 73Q255 67 261 68"/></g>
 `,
    'sky',
  );
}
