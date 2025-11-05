
export const renderMarkdown = (text: string): string => {
  if (!text) return '';
  const lines = text.split('\n');
  let html = '';
  let inList = false;
  let inNumberedList = false;

  // Table state
  let inTable = false;
  let tableHeader = '';
  let tableBody = '';

  const formatInline = (str: string) => str.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');

  const closeOpenBlocks = () => {
    if (inList) { html += '</ul>'; inList = false; }
    if (inNumberedList) { html += '</ol>'; inNumberedList = false; }
    if (inTable) {
      html += `<table class="min-w-full text-sm my-4 border-collapse border border-slate-300">
                  <thead>${tableHeader}</thead>
                  <tbody>${tableBody}</tbody>
               </table>`;
      inTable = false;
      tableHeader = '';
      tableBody = '';
    }
  };

  lines.forEach(line => {
    // Headers, HR - these are single-line blocks, so close any open blocks
    if (/^### (.*)/.test(line)) {
      closeOpenBlocks();
      html += `<h3 class="text-xl font-semibold mb-3 mt-4 text-gray-800">${formatInline(line.substring(4))}</h3>`;
      return;
    }
    if (/^#### (.*)/.test(line)) {
      closeOpenBlocks();
      html += `<h4 class="text-lg font-semibold mb-2 mt-3 text-gray-700">${formatInline(line.substring(5))}</h4>`;
      return;
    }
    if (/^---/.test(line)) {
      closeOpenBlocks();
      html += `<hr class="my-6 border-slate-300">`;
      return;
    }
    
    // Table
    if (/^\|.*\|$/.test(line)) {
      if (!inTable) {
        closeOpenBlocks();
        inTable = true;
      }
      
      const cells = line.split('|').slice(1, -1).map(c => c.trim());

      // Check for separator line |---|---|
      if (cells.every(c => /^-+$/.test(c))) {
        // This is the separator, just ignore it and move to body rows.
        return;
      }
      
      // If tableHeader is empty, this must be the header row.
      if (!tableHeader) {
        const headerCells = cells.map(c => `<th class="p-2 border border-slate-200 text-left font-semibold text-slate-700">${formatInline(c)}</th>`).join('');
        tableHeader = `<tr class="bg-slate-100">${headerCells}</tr>`;
      } else {
        const bodyCells = cells.map(c => `<td class="p-2 border border-slate-200 text-slate-600">${formatInline(c)}</td>`).join('');
        tableBody += `<tr class="hover:bg-sky-50">${bodyCells}</tr>`;
      }
      return;
    }
    
    // If we were in a table and this line is not a table line, close the table.
    if (inTable) {
      closeOpenBlocks();
    }

    // Numbered list
    if (/^\d+\.\s/.test(line)) {
      if (!inNumberedList) {
        closeOpenBlocks();
        html += '<ol class="list-decimal list-inside space-y-1 my-4 text-slate-700">';
        inNumberedList = true;
      }
      html += `<li>${formatInline(line.replace(/^\d+\.\s/, ''))}</li>`;
      return;
    }
    
    // Unordered list
    if (/^(\* |-)\s/.test(line)) {
      if (!inList) {
        closeOpenBlocks();
        html += '<ul class="list-disc list-inside space-y-1 my-4 text-slate-700">';
        inList = true;
      }
      html += `<li>${formatInline(line.substring(2))}</li>`;
      return;
    }

    // If none of the above, close any open blocks and treat as paragraph (if not empty)
    closeOpenBlocks();
    if (line.trim()) {
      html += `<p class="mb-4 text-slate-700 leading-relaxed">${formatInline(line)}</p>`;
    }
  });

  closeOpenBlocks(); // Close any remaining blocks at the end
  return html;
};
