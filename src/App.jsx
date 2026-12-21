import './App.css'
import PasskeyPanel from './PasskeyPanel'

function App() {
  return (
    <>
      <header className="header">
        <a href="#home" className="logo">EONJI<span>.</span></a>
        <nav className="nav" aria-label="주요 메뉴">
          <a href="#about">ABOUT</a>
          <a href="#career">CAREER</a>
          <a href="#skills">SKILLS</a>
          <a href="#projects">PROJECTS</a>
          <a href="#education">EDUCATION</a>
          <a href="#certifications">CERTIFICATIONS</a>
          <a href="#strengths">STRENGTHS</a>
        </nav>
      </header>

      <main>
        <section id="home" className="hero-section">
          <div className="hero-content">
            <p className="eyebrow">WELCOME TO MY PORTFOLIO</p>
            <h1>
              사용자와 시스템을 이해하고
              <br />
              <span>기술로 연결하는 IT 인재</span>
            </h1>
            <p className="hero-description">
              마케팅과 제조 현장에서 쌓은 경험을 바탕으로
              <br />
              IT 기술을 배우고 실제 문제 해결에 적용합니다.
            </p>
            <a href="#about" className="primary-button">
              더 알아보기 <span>↓</span>
            </a>
          </div>
          <div className="hero-card">
            <p className="card-label">MY PROFILE</p>
            <div className="profile-mark">E</div>
            <h2>EONJI</h2>
            <p>IT · Development · Infrastructure</p>
            <div className="profile-line"></div>
            <span>LEARN · BUILD · GROW</span>
          </div>
        </section>

        <section id="about" className="section">
          <p className="section-label">01 / ABOUT ME</p>
          <h2 className="section-title">경험을 기술로 연결합니다.</h2>
          <p className="section-description">
            마케팅에서 IT로 진로를 확장하며 사용자 관점과 현장 경험에 기술 역량을 더하고 있습니다.
          </p>
          <div className="about-story">
            <p>
              반도체 생산 현장에서 약 3년 10개월간 근무하며 정해진 기준에 따라 정밀하게 작업하고 작은 이상도 놓치지 않는 태도를 길렀습니다.
              이후 온라인 마케팅 업무를 경험하며 고객이 원하는 정보를 파악하고 콘텐츠를 효과적으로 전달하는 방법을 배웠습니다.
            </p>
            <p>
              제조 현장과 마케팅 업무에서 쌓은 경험을 바탕으로 IT 분야에 도전했습니다. Java 풀스택 교육과 팀 프로젝트를 통해
              웹 서비스 구현을 경험했고, 현재는 Linux 서버와 네트워크·보안 분야까지 학습 범위를 넓히고 있습니다.
            </p>
            <p className="about-highlight">
              사용자 입장에서 생각하는 시각, 현장에서 기른 정확성과 책임감, 새로운 기술을 꾸준히 익히는 학습력을
              바탕으로 안정적인 IT 서비스와 시스템 운영에 기여하고 싶습니다.
            </p>
          </div>
          <div className="about-grid">
            <article className="info-card">
              <span className="info-number">01</span>
              <h3>FIELD EXPERIENCE</h3>
              <p>반도체 생산 현장 경험</p>
              <small>정밀 검사 · 작업 기준 준수 · 약 3년 10개월</small>
            </article>
            <article className="info-card">
              <span className="info-number">02</span>
              <h3>USER PERSPECTIVE</h3>
              <p>디지털 마케팅 경험</p>
              <small>콘텐츠 운영 · 키워드 분석 · 유입 및 전환 분석</small>
            </article>
            <article className="info-card">
              <span className="info-number">03</span>
              <h3>IT LEARNING</h3>
              <p>개발·서버·보안 학습</p>
              <small>웹 프로젝트 구현 및 Linux·네트워크 실습</small>
            </article>
          </div>
        </section>

        <section id="career" className="section">
          <p className="section-label">02 / CAREER</p>
          <h2 className="section-title">경력 사항</h2>
          <p className="section-description">
            서로 다른 업무 환경에서 쌓은 경험을 IT 업무에 필요한 역량으로 연결합니다.
          </p>
          <div className="timeline">
            <article className="timeline-item">
              <p className="timeline-date">2026.02 – 2026.07</p>
              <h3>김천시선거관리위원회</h3>
              <p className="timeline-role">회계 안내요원 · 사무보조</p>
              <p className="timeline-detail">계약직 근무 · 계약 기간 만료</p>
            </article>
            <article className="timeline-item">
              <p className="timeline-date">2024.02 – 2025.03</p>
              <h3>동부회원권거래소</h3>
              <p className="timeline-role">온라인 마케팅 업무</p>
              <ul>
                <li>블로그·카페 및 홈페이지 콘텐츠 운영</li>
                <li>키워드 분석을 통한 유입 및 전환 분석</li>
              </ul>
              <p className="timeline-detail">계약 기간 만료</p>
            </article>
            <article className="timeline-item">
              <p className="timeline-date">2018.11 – 2022.09</p>
              <h3>에스케이하이닉스시스템아이씨(주)</h3>
              <p className="timeline-role">반도체 생산직</p>
              <p className="timeline-detail">해외 근무 · 근무 조건 변경으로 퇴사</p>
            </article>
          </div>
        </section>

        <section id="skills" className="section dark-section">
          <p className="section-label">03 / TECH STACK</p>
          <h2 className="section-title">기술 역량</h2>
          <p className="section-description">
            교육과 팀 프로젝트, 실습을 통해 학습하고 활용한 기술입니다.
          </p>
          <div className="skills-grid">
            <article className="skill-card">
              <h3>FRONTEND</h3>
              <p>React</p>
              <p>JavaScript</p>
              <p>HTML · CSS</p>
              <p>Vite</p>
            </article>

            <article className="skill-card">
              <h3>BACKEND</h3>
              <p>Java</p>
              <p>Spring Boot</p>
              <p>JPA</p>
              <p>REST API</p>
            </article>

            <article className="skill-card">
              <h3>SERVER & INFRASTRUCTURE</h3>
              <p>Linux (RHEL)</p>
              <p>Windows Server</p>
              <p>Docker</p>
              <p>NFS · SSH</p>
              <p>Nginx</p>
            </article>

            <article className="skill-card">
              <h3>NETWORK & SECURITY</h3>
              <p>TCP/IP</p>
              <p>DNS</p>
              <p>방화벽 설정</p>
              <p>서버 보안 점검</p>
            </article>

            <article className="skill-card">
              <h3>DATABASE</h3>
              <p>MariaDB</p>
              <p>MySQL</p>
            </article>

            <article className="skill-card">
              <h3>TOOLS</h3>
              <p>Git · GitHub</p>
              <p>VS Code</p>
              <p>VMware</p>
            </article>
          </div>
          <p className="skill-note">※ 교육 및 프로젝트에서 학습·실습한 기술을 기준으로 작성했습니다.</p>
        </section>

        <section id="projects" className="section">
          <p className="section-label">04 / PROJECTS</p>
          <h2 className="section-title">프로젝트 경험</h2>
          <p className="section-description">
            학습한 기술을 팀 프로젝트에 적용해 웹 서비스 기능을 구현했습니다.
          </p>
          <article className="project-card">
            <div className="project-top">
              <span className="project-type">TEAM PROJECT</span>
              <span className="project-date">2025</span>
            </div>
            <h3>반려동물 전용 중고 거래 플랫폼</h3>
            <p>
              반려동물 관련 상품을 거래할 수 있는 웹 서비스 프로젝트입니다.
              공지사항과 회원 관련 기능을 담당했습니다.
            </p>
            <div className="project-details">
              <div><strong>MY ROLE</strong><p>공지사항 · 회원가입 · 회원정보 수정 · 회원탈퇴</p></div>
              <div><strong>TECH STACK</strong><p>React · Spring Boot · JPA · MariaDB</p></div>
              <div><strong>IMPLEMENTATION</strong><p>공지사항 조회 및 페이징, 권한별 관리 기능</p></div>
              <div><strong>LEARNING</strong><p>프론트엔드와 백엔드 API 연동 및 데이터 처리 경험</p></div>
            </div>
            <div className="project-award">
              <a
                href="https://docs.google.com/presentation/d/11fbbeuI8Y9AFA3_f4Z3G8gY6gf_JIE2L/edit?usp=sharing&ouid=110589342790403742894&rtpof=true&sd=true"
                target="_blank"
                rel="noopener noreferrer"
                className="primary-button"
              >
                프로젝트 발표 자료 보기 ↗
              </a>
              <span>🏆</span><p>2025 대구 지역 ICT 프로젝트 발표 장려상</p>
            </div>
          </article>
        </section>

        <section id="education" className="section">
          <p className="section-label">05 / EDUCATION</p>
          <h2 className="section-title">교육 및 훈련</h2>
          <p className="section-description">
            마케팅·콘텐츠 분야의 학습에서 개발과 IT 인프라 분야로 학습 영역을 확장했습니다.
          </p>
          <div className="timeline">
            <article className="timeline-item">
              <p className="timeline-date">2026.10 – 2027.01</p>
              <h3>코리아IT아카데미</h3>
              <p className="timeline-role">SKT ALEPH AI 보안·네트워크 분야 실무 인재 양성 교육 프로그램</p>
              <p className="timeline-detail">Linux · Windows Server · 네트워크 · 보안 실습</p>
              <span className="status-label">수강 중</span>
            </article>
            <article className="timeline-item">
              <p className="timeline-date">2025.03 – 2025.09</p>
              <h3>윤성컴퓨터디자인DX아카데미</h3>
              <p className="timeline-role">AWS 활용 자바 풀스택 개발자 양성</p>
              <p className="timeline-detail">Java · Spring Boot · JPA · React · AWS</p>
            </article>
            <article className="timeline-item">
              <p className="timeline-date">2023.05 – 2023.08</p>
              <h3>배움디자인회계캐드컴퓨터학원</h3>
              <p className="timeline-role">멀티콘텐츠 제작</p>
              <p className="timeline-detail">UI/UX 디자인 · 모션영상 제작 · 콘텐츠 디자인 개발</p>
            </article>
            <article className="timeline-item">
              <p className="timeline-date">2017.11 – 2018.02</p>
              <h3>현대회계경영직업전문학교</h3>
              <p className="timeline-role">회계 관련 교육</p>
              <p className="timeline-detail">전산회계 · 세무 · ERP 회계</p>
            </article>
          </div>
        </section>
        <section id="certifications" className="section dark-section">
          <p className="section-label">06 / CERTIFICATIONS</p>
          <h2 className="section-title">자격증</h2>
          <p className="section-description">
            취득한 자격과 현재 준비 중인 자격을 정리했습니다.
          </p>

          <div className="cert-grid">
            <article className="cert-card">
              <span className="cert-status">필기 합격 · 실기 준비 중</span>
              <h3>정보처리기사</h3>
              <p>2025.06</p>
            </article>

            <article className="cert-card">
              <span className="cert-status">취득</span>
              <h3>컴퓨터그래픽기능사</h3>
              <p>2023.09</p>
            </article>

            <article className="cert-card">
              <span className="cert-status">취득</span>
              <h3>컴퓨터활용능력 1급</h3>
              <p>2023.04</p>
            </article>

            <article className="cert-card">
              <span className="cert-status">취득</span>
              <h3>정보처리기능사</h3>
              <p>2017.03</p>
            </article>

            <article className="cert-card">
              <span className="cert-status">취득</span>
              <h3>워드프로세서 3급</h3>
              <p>2010.12</p>
            </article>

            <article className="cert-card">
              <span className="cert-status">취득</span>
              <h3>ITQ 엑셀</h3>
              <p>2009.11</p>
            </article>

            <article className="cert-card">
              <span className="cert-status">취득</span>
              <h3>ITQ 파워포인트</h3>
              <p>2009.06</p>
            </article>

            <article className="cert-card">
              <span className="cert-status">취득</span>
              <h3>ITQ 한글</h3>
              <p>2008.12</p>
            </article>
          </div>
        </section>

        <section id="strengths" className="section">
          <p className="section-label">07 / STRENGTHS</p>
          <h2 className="section-title">경험으로 증명하는 강점</h2>
          <p className="section-description">이전 경력과 IT 학습 과정에서 쌓은 역량입니다.</p>
          <div className="strength-list light-strength-list">
            <article className="strength-item">
              <span>01</span>
              <div>
                <h3>사용자 관점에서 생각하는 능력</h3>
                <p>온라인 마케팅 업무에서 블로그·카페·홈페이지 콘텐츠를 운영하고 키워드와 유입·전환을 분석했습니다. 이를 통해 정보를 찾는 사람의 관점에서 콘텐츠와 서비스를 바라보는 경험을 쌓았습니다.</p>
              </div>
            </article>
            <article className="strength-item">
              <span>02</span>
              <div>
                <h3>정확성과 지속적인 관찰</h3>
                <p>반도체 생산 현장에서 약 3년 10개월간 근무하며 정해진 작업 기준과 절차를 준수했습니다. 이러한 경험은 서버와 네트워크 상태를 꾸준히 확인하고 작은 이상 징후도 주의 깊게 살피는 태도의 기반이 되었습니다.</p>
              </div>
            </article>
            <article className="strength-item">
              <span>03</span>
              <div>
                <h3>새로운 분야에 도전하고 적용하는 학습력</h3>
                <p>반도체 생산 현장과 온라인 마케팅 업무를 경험한 뒤 Java 풀스택 교육을 수료하고 팀 프로젝트에서 공지사항 및 회원 관련 기능을 구현했습니다. 현재는 Linux·네트워크·보안 분야로 학습을 확장하고 있습니다.</p>
              </div>
            </article>
          </div>
        </section>

        <PasskeyPanel />

        <section className="closing-section">
          <p className="section-label">THANK YOU</p>
          <h2>경험을 바탕으로 배우고 성장하겠습니다.</h2>
          <p>방문해 주셔서 감사합니다.</p>
          <a href="#home" className="primary-button">맨 위로 ↑</a>
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 EONJI. PORTFOLIO</p>
        <p>LEARN · BUILD · GROW</p>
      </footer>
    </>
  )
}

export default App