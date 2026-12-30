import React, { useState } from 'react';
import { Award, Check, MapPin, Phone, UserCheck, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { TOPPER_SPOTLIGHT_IMAGE } from '../../data/seedData';
import { TRANSLATIONS } from '../../data/translations';
import type { Course, Enquiry } from '../../types/portal';

export function CoursesAndToppersSection() {
  const { state, language, openEnquiryModal, saveItem, showToast } = usePortal();
  const t = TRANSLATIONS[language];

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [topperImgFailed, setTopperImgFailed] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactClass, setContactClass] = useState('Class 10th JAC/CBSE');
  const [contactMsg, setContactMsg] = useState('');

  const handleQuickEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = contactPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      showToast('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }
    const item: Enquiry = {
      id: `e${Date.now()}`,
      name: contactName.trim(),
      phone: cleanPhone,
      targetClass: contactClass,
      message: contactMsg.trim() || 'Requested admission callback from website.',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'New',
    };
    saveItem('enquiries', item);
    setContactName('');
    setContactPhone('');
    setContactMsg('');
    showToast('Admission enquiry submitted! GCC Panki office will call you shortly.');
  };

  return (
    <>
      {/* Courses Section */}
      <section id="courses" className="py-14 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 ${
                language === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.coursesHeading}
            </h2>
            <p
              className={`text-sm text-slate-600 ${
                language === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.coursesSub}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {state.courses.map((course, idx) => (
              <div
                key={course.id}
                className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-bold text-indigo-950">
                      0{idx + 1}. {course.batchTag}
                    </span>
                    <span className="font-mono font-bold text-emerald-700 tabular-nums">
                      {course.fee}
                    </span>
                  </div>

                  <h3
                    className={`text-xl font-extrabold text-slate-950 ${
                      language === 'hi' ? 'font-hindi' : ''
                    }`}
                  >
                    {language === 'hi' ? course.titleHi : course.title}
                  </h3>

                  <div className="text-xs text-slate-500">
                    <span>{course.schedule}</span>
                    <span aria-hidden="true"> · </span>
                    <span>Faculty: {course.faculty}</span>
                  </div>

                  <ul className="space-y-1.5 pt-2 text-xs text-slate-700">
                    {course.syllabus.map((point, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => openEnquiryModal(course.title)}
                    className="px-4 py-2 rounded-lg bg-indigo-950 hover:bg-red-600 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                  >
                    Join This Batch
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(course)}
                    className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                  >
                    View Syllabus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Toppers Hall of Merit */}
      <section id="toppers" className="py-14 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-2">
                <h2
                  className={`text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 ${
                    language === 'hi' ? 'font-hindi' : ''
                  }`}
                >
                  {t.toppersHeading}
                </h2>
                <p
                  className={`text-sm text-slate-600 ${
                    language === 'hi' ? 'font-hindi' : ''
                  }`}
                >
                  {t.toppersSub}
                </p>
              </div>

              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]">
                {!topperImgFailed ? (
                  <img
                    src={TOPPER_SPOTLIGHT_IMAGE}
                    alt="GCC Panki academic toppers celebrating board results"
                    referrerPolicy="no-referrer"
                    onError={() => setTopperImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-indigo-950 text-white">
                    <Award className="w-10 h-10 text-amber-400 mb-2" />
                    <div className="font-bold text-sm">GCC Toppers 2026</div>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4 content-start">
              {state.toppers.map((topper) => (
                <div
                  key={topper.id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="text-xs text-slate-500">
                    <span>{topper.exam}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{topper.year}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-950">
                    {topper.name}
                  </h3>
                  <div className="text-xl font-extrabold text-red-600 tabular-nums">
                    {topper.score}
                  </div>
                  <div className="text-xs font-bold text-indigo-950">
                    {topper.rank}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Faculty Section */}
      <section id="faculty" className="py-14 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 ${
                language === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.facultyHeading}
            </h2>
            <p
              className={`text-sm text-slate-600 ${
                language === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.facultySub}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {state.faculty.map((f) => (
              <div
                key={f.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-square bg-slate-100 overflow-hidden">
                  <img
                    src={f.image}
                    alt={f.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-amber-700">
                      {f.experience} Experience
                    </div>
                    <h3 className="text-base font-extrabold text-slate-950">
                      {f.name}
                    </h3>
                    <div className="text-xs font-bold text-indigo-950">{f.role}</div>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {f.bio}
                    </p>
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 pt-2 border-t border-slate-100">
                    {f.subjects}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Admission Enquiry */}
      <section id="contact" className="py-14 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <h2
                  className={`text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 ${
                    language === 'hi' ? 'font-hindi' : ''
                  }`}
                >
                  {t.contactHeading}
                </h2>
                <p
                  className={`text-sm text-slate-600 ${
                    language === 'hi' ? 'font-hindi' : ''
                  }`}
                >
                  {t.contactSub}
                </p>
              </div>

              <div className="space-y-3 text-sm text-slate-700 pt-2">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-1" />
                  <div>
                    <div className="font-bold text-slate-950">
                      {state.settings.schoolName}
                    </div>
                    <div className="text-xs text-slate-600">
                      {state.settings.address}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-indigo-950 shrink-0 mt-1" />
                  <div className="space-y-1.5">
                    <a
                      href={`tel:+91${state.settings.phone.replace(/\D/g, '').slice(-10)}`}
                      className="font-bold text-slate-950 font-mono hover:text-red-600 transition-colors inline-block"
                    >
                      +91 {state.settings.phone.replace(/\D/g, '').slice(-10)}
                    </a>
                    <div className="text-xs text-slate-600">
                      Tuition Hours: Mon–Sat · 6:30 AM – 6:30 PM
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <a
                        href={`tel:+91${state.settings.phone.replace(/\D/g, '').slice(-10)}`}
                        className="px-3 py-1 rounded-lg bg-indigo-950 hover:bg-indigo-900 text-white text-[11px] font-bold transition-colors"
                      >
                        Call Now
                      </a>
                      <a
                        href={`https://wa.me/91${state.settings.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent('Namaste! Mujhe Goal Coaching Centre, Panki ke tuition batch ki jaankari chahiye.')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <UserCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                  <div className="text-xs text-slate-600">
                    Director Desk: Md Jamshed Sir · Free 3-Day Offline Demo Classes Available
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200">
              <h3 className="text-lg font-extrabold text-slate-950 mb-4">
                Quick Admission &amp; Demo Enquiry
              </h3>
              <form onSubmit={handleQuickEnquiry} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student / Parent Name
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile Number (10 digits)
                    </label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="e.g. 9162943499"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target Class / Batch
                  </label>
                  <select
                    value={contactClass}
                    onChange={(e) => setContactClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option>Class 6th–7th Tuition</option>
                    <option>Class 8th Foundation</option>
                    <option>Class 9th Foundation</option>
                    <option>Class 10th JAC/CBSE</option>
                    <option>Class 11th Science (PCM/PCB)</option>
                    <option>Class 12th Science (PCM)</option>
                    <option>Class 12th Science (PCB)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Message (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                    placeholder="Preferred timing or question..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-indigo-950 hover:bg-red-600 text-white text-xs font-extrabold transition-colors"
                >
                  Submit Enquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="no-print bg-slate-950 text-slate-400 border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <span className="font-bold text-white">{state.settings.schoolName}</span>
            <span aria-hidden="true"> · </span>
            <span>Academic Tuition Centre (Classes 6th–12th, JAC &amp; CBSE)</span>
            <span aria-hidden="true"> · </span>
            <a
              href={`tel:+91${state.settings.phone.replace(/\D/g, '').slice(-10)}`}
              className="font-mono text-amber-400 hover:text-amber-300 font-bold"
            >
              Ph: +91 {state.settings.phone.replace(/\D/g, '').slice(-10)}
            </a>
          </div>
          <div className="flex items-center gap-5">
            <a href="#results" className="hover:text-white transition-colors">
              Results
            </a>
            <a href="#courses" className="hover:text-white transition-colors">
              Courses
            </a>
            <a href="#faculty" className="hover:text-white transition-colors">
              Faculty
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Admission
            </a>
          </div>
        </div>
      </footer>

      {/* Syllabus Detail Modal */}
      {selectedCourse && (
        <div className="no-print fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4 relative">
            <button
              type="button"
              onClick={() => setSelectedCourse(null)}
              aria-label="Close syllabus modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-xs font-bold text-indigo-900">
              {selectedCourse.batchTag} · {selectedCourse.fee}
            </div>
            <h3 className="text-xl font-extrabold text-slate-950">
              {selectedCourse.title}
            </h3>
            <p className="text-xs text-slate-600">
              Schedule: {selectedCourse.schedule} · Faculty: {selectedCourse.faculty}
            </p>
            <ul className="space-y-2 text-sm text-slate-700 pt-2">
              {selectedCourse.syllabus.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const title = selectedCourse.title;
                  setSelectedCourse(null);
                  openEnquiryModal(title);
                }}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Register for Demo Class
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
