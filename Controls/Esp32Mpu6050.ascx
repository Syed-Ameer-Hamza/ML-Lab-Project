<%@ Control Language="C#" ClassName="Esp32Mpu6050" %>
<%-- Wiring picture --%>
<svg viewBox="0 0 640 400" role="img" aria-label="ESP32 DevKit V1 wired to GY-521: 3V3 to VCC (red), GND to GND (black), D21 to SDA (blue), D22 to SCL (amber). D21, D22, SDA and SCL are highlighted.">
              <defs>
                <linearGradient id="shield" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#F3F4F6"/><stop offset=".5" stop-color="#C9CED6"/><stop offset="1" stop-color="#E5E7EB"/>
                </linearGradient>
                <linearGradient id="usb" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#E5E7EB"/><stop offset="1" stop-color="#9CA3AF"/>
                </linearGradient>
                <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#F6D365"/><stop offset="1" stop-color="#C08A1E"/>
                </linearGradient>
                <filter id="soft" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0F172A" flood-opacity=".18"/>
                </filter>
                <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="2.5"/>
                </filter>
                <!-- header pin -->
                <g id="hpin">
                  <rect x="-5" y="-5" width="10" height="10" rx="1.5" fill="url(#gold)"/>
                  <circle r="2.4" fill="#3F2D0A"/>
                </g>
              </defs>

              <!-- ESP32 board -->
              <g filter="url(#soft)">
                <rect x="40" y="28" width="150" height="344" rx="8" fill="#1B2230"/>
              </g>
              <rect x="40" y="28" width="150" height="344" rx="8" fill="none" stroke="#0B0F17"/>
              <!-- mounting holes -->
              <g fill="#0B0F17" stroke="#B8902C" stroke-width="1.5">
                <circle cx="52" cy="40" r="4"/><circle cx="178" cy="40" r="4"/>
                <circle cx="52" cy="360" r="4"/><circle cx="178" cy="360" r="4"/>
              </g>
              <!-- WROOM module -->
              <rect x="76" y="36" width="78" height="132" rx="3" fill="#12161F" stroke="#2A3242"/>
              <!-- PCB antenna -->
              <path d="M80 44 h18 v12 h8 v-12 h8 v12 h8 v-12 h8 v12 h8 v-12 h12" fill="none" stroke="#C08A1E" stroke-width="2"/>
              <rect x="80" y="66" width="70" height="96" rx="2" fill="url(#shield)" stroke="#9CA3AF"/>
              <rect x="84" y="70" width="62" height="88" rx="1.5" fill="none" stroke="#FFFFFF" stroke-opacity=".6"/>
              <text x="115" y="104" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="#374151">ESP-WROOM-32</text>
              <text x="115" y="117" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#6B7280">Wi-Fi · BT · BLE</text>
              <rect x="103" y="128" width="24" height="16" rx="1" fill="none" stroke="#9CA3AF" stroke-width=".8"/>
              <text x="115" y="139" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6" fill="#6B7280">FCC</text>

              <!-- onboard parts -->
              <rect x="96" y="250" width="38" height="24" rx="2" fill="#0F131B" stroke="#374151"/>
              <text x="115" y="265" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="5.5" fill="#6B7280">CP2102</text>
              <rect x="100" y="210" width="30" height="14" rx="1.5" fill="#0F131B" stroke="#374151"/>
              <text x="115" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="5" fill="#6B7280">AMS1117</text>
              <circle cx="115" cy="192" r="3" fill="#EF4444"/><circle cx="115" cy="192" r="6" fill="#EF4444" opacity=".2"/>
              <!-- EN / BOOT buttons -->
              <g>
                <rect x="72" y="326" width="18" height="14" rx="2" fill="#D1D5DB" stroke="#6B7280"/>
                <circle cx="81" cy="333" r="4" fill="#4B5563"/>
                <rect x="140" y="326" width="18" height="14" rx="2" fill="#D1D5DB" stroke="#6B7280"/>
                <circle cx="149" cy="333" r="4" fill="#4B5563"/>
                <text x="81" y="320" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6" fill="#9CA3AF">EN</text>
                <text x="149" y="320" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6" fill="#9CA3AF">BOOT</text>
              </g>
              <!-- micro-USB -->
              <rect x="97" y="352" width="36" height="26" rx="3" fill="url(#usb)" stroke="#6B7280"/>
              <rect x="104" y="370" width="22" height="5" rx="1.5" fill="#374151"/>

              <!-- Header pins -->
              <g id="leftHeader"></g>
              <g id="rightHeader"></g>

              <!-- GY-521 board -->
              <g filter="url(#soft)">
                <rect x="430" y="136" width="176" height="136" rx="6" fill="#1D4ED8"/>
              </g>
              <rect x="430" y="136" width="176" height="136" rx="6" fill="none" stroke="#1E3A8A"/>
              <g fill="#0B1F5C" stroke="#E5C26A" stroke-width="1.5">
                <circle cx="590" cy="152" r="5"/><circle cx="590" cy="256" r="5"/>
              </g>
              <!-- MPU chip -->
              <rect x="510" y="180" width="44" height="44" rx="2" fill="#111827" stroke="#374151"/>
              <circle cx="516" cy="186" r="2" fill="#4B5563"/>
              <text x="532" y="204" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#9CA3AF">MPU</text>
              <text x="532" y="213" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#9CA3AF">6050</text>
              <!-- small parts -->
              <rect x="512" y="148" width="22" height="12" rx="1" fill="#111827"/>
              <g fill="#D6C7A1"><rect x="566" y="190" width="10" height="5" rx="1"/><rect x="566" y="202" width="10" height="5" rx="1"/><rect x="566" y="214" width="10" height="5" rx="1"/></g>
              <rect x="500" y="244" width="8" height="5" rx="1" fill="#10B981"/>
              <text x="540" y="262" font-family="JetBrains Mono, monospace" font-size="7" font-weight="600" fill="#BFDBFE">GY-521</text>
              <!-- axis -->
              <g stroke="#BFDBFE" stroke-width="1" fill="none">
                <path d="M572 168 h14 M572 168 v-12"/>
              </g>
              <text x="588" y="171" font-family="JetBrains Mono, monospace" font-size="6" fill="#BFDBFE">X</text>
              <text x="569" y="155" font-family="JetBrains Mono, monospace" font-size="6" fill="#BFDBFE">Y</text>
              <g id="gyHeader"></g>

              <!-- Jumper wires -->
              <g fill="none" stroke-linecap="round">
                <!-- 3V3 -->
                <path d="M190 338 C 300 338, 320 158, 438 158" stroke="#7F1D1D" stroke-width="7"/>
                <path d="M190 338 C 300 338, 320 158, 438 158" stroke="#DC2626" stroke-width="5"/>
                <path d="M190 337 C 300 337, 320 157, 438 157" stroke="#FCA5A5" stroke-width="1" opacity=".6"/>
                <!-- GND -->
                <path d="M190 321 C 290 321, 340 172, 438 172" stroke="#000" stroke-width="7"/>
                <path d="M190 321 C 290 321, 340 172, 438 172" stroke="#1F2937" stroke-width="5"/>
                <path d="M190 320 C 290 320, 340 171, 438 171" stroke="#6B7280" stroke-width="1" opacity=".7"/>
                <!-- SCL (D22) -->
                <path d="M190 117 C 300 117, 330 186, 438 186" stroke="#92400E" stroke-width="7"/>
                <path d="M190 117 C 300 117, 330 186, 438 186" stroke="#F59E0B" stroke-width="5"/>
                <path d="M190 116 C 300 116, 330 185, 438 185" stroke="#FDE68A" stroke-width="1" opacity=".8"/>
                <!-- SDA (D21) -->
                <path d="M190 168 C 300 168, 330 200, 438 200" stroke="#1E3A8A" stroke-width="7"/>
                <path d="M190 168 C 300 168, 330 200, 438 200" stroke="#2563EB" stroke-width="5"/>
                <path d="M190 167 C 300 167, 330 199, 438 199" stroke="#93C5FD" stroke-width="1" opacity=".8"/>
              </g>
              <!-- wire ends -->
              <g stroke="#0B0F17" stroke-width=".8">
                <rect x="184" y="111" width="14" height="12" rx="1.5" fill="#111827"/>
                <rect x="184" y="162" width="14" height="12" rx="1.5" fill="#111827"/>
                <rect x="184" y="315" width="14" height="12" rx="1.5" fill="#111827"/>
                <rect x="184" y="332" width="14" height="12" rx="1.5" fill="#111827"/>
                <rect x="432" y="152" width="14" height="12" rx="1.5" fill="#111827"/>
                <rect x="432" y="166" width="14" height="12" rx="1.5" fill="#111827"/>
                <rect x="432" y="180" width="14" height="12" rx="1.5" fill="#111827"/>
                <rect x="432" y="194" width="14" height="12" rx="1.5" fill="#111827"/>
              </g>

              <!-- tested pins -->
              <g fill="none" stroke="#2563EB">
                <circle cx="178" cy="168" r="10" stroke-width="2" filter="url(#glow)" opacity=".8"/>
                <circle cx="178" cy="168" r="10" stroke-width="1.5"/>
                <circle cx="178" cy="168" r="10" stroke-width="1.5" class="pulse"/>
                <circle cx="446" cy="200" r="10" stroke-width="2" filter="url(#glow)" opacity=".8"/>
                <circle cx="446" cy="200" r="10" stroke-width="1.5"/>
                <circle cx="446" cy="200" r="10" stroke-width="1.5" class="pulse"/>
              </g>
              <g fill="none" stroke="#F59E0B">
                <circle cx="178" cy="117" r="10" stroke-width="2" filter="url(#glow)" opacity=".8"/>
                <circle cx="178" cy="117" r="10" stroke-width="1.5"/>
                <circle cx="178" cy="117" r="10" stroke-width="1.5" class="pulse"/>
                <circle cx="446" cy="186" r="10" stroke-width="2" filter="url(#glow)" opacity=".8"/>
                <circle cx="446" cy="186" r="10" stroke-width="1.5"/>
                <circle cx="446" cy="186" r="10" stroke-width="1.5" class="pulse"/>
              </g>

              <!-- labels -->
              <g font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">
                <rect x="250" y="64" width="98" height="20" rx="5" fill="#fff" stroke="#FCD34D"/>
                <text x="299" y="78" text-anchor="middle" fill="#B45309">D22 → SCL</text>
                <line x1="270" y1="84" x2="262" y2="120" stroke="#FCD34D" stroke-dasharray="2 2"/>
                <rect x="205" y="205" width="98" height="20" rx="5" fill="#fff" stroke="#93C5FD"/>
                <text x="254" y="219" text-anchor="middle" fill="#1D4ED8">D21 → SDA</text>
                <line x1="240" y1="205" x2="240" y2="177" stroke="#93C5FD" stroke-dasharray="2 2"/>
              </g>
            </svg>
