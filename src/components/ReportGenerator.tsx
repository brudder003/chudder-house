import React from 'react';

const ReportGenerator: React.FC = () => {
  return (
    <button type="button" onClick={() => window.print()} className="px-3 py-2 bg-gray-100 rounded hover:bg-gray-200 no-print">
      Print / Save as PDF
    </button>
  );
};

export default ReportGenerator;


