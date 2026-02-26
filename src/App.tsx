import React, { useState, useRef } from 'react';
import { Download, FileText, Plus, Trash2, Printer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ExamData {
  programme: string;
  course: string;
  subject: string;
  semester: string;
  time: string;
  marks: string;
  questions: string[];
}

export default function App() {
  const [data, setData] = useState<ExamData>({
    programme: '',
    course: '',
    subject: '',
    semester: 'March 2026',
    time: '1 Hour',
    marks: '30',
    questions: ['', '', ''],
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuestionChange = (index: number, value: string) => {
    const newQuestions = [...data.questions];
    newQuestions[index] = value;
    setData((prev) => ({ ...prev, questions: newQuestions }));
  };

  const addQuestion = () => {
    setData((prev) => ({
      ...prev,
      questions: [...prev.questions, ''],
    }));
  };

  const removeQuestion = (index: number) => {
    if (data.questions.length <= 1) return;
    const newQuestions = data.questions.filter((_, i) => i !== index);
    setData((prev) => ({ ...prev, questions: newQuestions }));
  };

  const downloadPDF = async () => {
    if (!previewRef.current) return;
    setIsGenerating(true);

    try {
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Exam_Paper_${data.subject || 'Document'}.pdf`);

      // Reset form after download
      setData({
        programme: '',
        course: '',
        subject: '',
        semester: 'March 2026',
        time: '1 Hour',
        marks: '30',
        questions: ['', '', ''],
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const isFormValid = data.programme && data.course && data.subject && data.questions.every(q => q.trim() !== '');

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a] font-sans selection:bg-indigo-100">
      <header className="bg-white border-b border-black/5 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
              <FileText size={24} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">Exam Paper Gen</h1>
          </div>
          <button
            onClick={downloadPDF}
            disabled={isGenerating}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${!isGenerating
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg active:scale-95'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
          >
            {isGenerating ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Download size={18} />
            )}
            <span>Download PDF</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <section className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-black/5">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-indigo-600 rounded-full" />
              Document Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Programme</label>
                <input
                  type="text"
                  name="programme"
                  value={data.programme}
                  onChange={handleInputChange}
                  placeholder="e.g. B.Com (Accounting & Finance)"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Course / Subject</label>
                <input
                  type="text"
                  name="subject"
                  value={data.subject}
                  onChange={handleInputChange}
                  placeholder="e.g. Financial Accounting"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Semester</label>
                <input
                  type="text"
                  name="semester"
                  value={data.semester}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</label>
                <input
                  type="text"
                  name="time"
                  value={data.time}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Marks</label>
                <input
                  type="text"
                  name="marks"
                  value={data.marks}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-black/5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <span className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                Questions
              </h2>
              <button
                onClick={addQuestion}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors active:scale-95"
              >
                <Plus size={16} />
                Add Question
              </button>
            </div>
            <div className="space-y-4">
              {data.questions.map((question, index) => (
                <div key={index} className="space-y-1.5 relative group">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Question {index + 1}</label>
                    {data.questions.length > 1 && (
                      <button
                        onClick={() => removeQuestion(index)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        title="Remove Question"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <textarea
                    value={question}
                    onChange={(e) => handleQuestionChange(index, e.target.value)}
                    placeholder={`Enter question ${index + 1}...`}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Preview Section */}
        <section className="relative">
          <div className="sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-widest">Live Preview</h2>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Printer size={14} />
                <span>A4 Format</span>
              </div>
            </div>

            <div className="bg-white shadow-2xl rounded-sm overflow-hidden border border-gray-200">
              <div
                ref={previewRef}
                className="w-full aspect-[1/1.4142] p-[10%] font-serif"
                style={{
                  fontSize: '12pt',
                  lineHeight: '1.5',
                  backgroundColor: '#ffffff',
                  color: '#000000'
                }}
              >
                {/* College Header */}
                <div className="text-center space-y-1 mb-8">
                  <h3 className="font-bold text-lg uppercase">ST. GONSALO GARCIA COLLEGE OF ARTS AND COMMERCE, VASAI</h3>
                  <div className="flex justify-between items-center text-sm font-bold mt-4">
                    <span>EXTERNAL EXAM</span>
                    <span>SEMESTER: {data.semester}</span>
                  </div>
                </div>

                {/* Exam Details Grid */}
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between border-b border-[#e5e5e5] pb-1">
                    <span className="font-bold">PROGRAMME – <span className="font-normal ml-2">{data.programme || '____________________'}</span></span>
                    <span className="font-bold">TIME - <span className="font-normal ml-2">{data.time}</span></span>
                  </div>
                  <div className="flex justify-between border-b border-[#e5e5e5] pb-1">
                    <span className="font-bold">COURSE / SUBJECT – <span className="font-normal ml-2">{data.subject || '____________________'}</span></span>
                    <span className="font-bold">MARKS- <span className="font-normal ml-2">{data.marks}</span></span>
                  </div>
                </div>

                <div className="border-t-2 border-[#000000] my-6"></div>

                {/* Instructions */}
                <div className="mb-8">
                  <p className="font-bold text-left mb-6">निम्नलिखित तीन प्रश्नों में से किन्हीं दो प्रश्नों के उत्तर लिखिए।</p>

                  {/* Questions List */}
                  <div className="space-y-6">
                    {data.questions.map((q, i) => (
                      <div key={i} className="flex gap-4">
                        <span className="font-bold">Q.{i + 1}</span>
                        <p className="flex-1 whitespace-pre-wrap">{q || '................................................................................................................................................................................................................................................................................................'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
