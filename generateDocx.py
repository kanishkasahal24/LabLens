import zipfile
import re
import os
import html

def escape_xml(text):
    return html.escape(text).encode('ascii', 'xmlcharrefreplace').decode('ascii')

def create_p(text, style='Normal', bold=False, italic=False, size=22, color=None, space_after=120, align='left'):
    align_xml = f'<w:jc w:val="{align}"/>' if align != 'left' else ''
    color_xml = f'<w:color w:val="{color}"/>' if color else ''
    b_xml = '<w:b/>' if bold else ''
    i_xml = '<w:i/>' if italic else ''

    return f"""<w:p>
  <w:pPr>
    <w:pStyle w:val="{style}"/>
    {align_xml}
    <w:spacing w:after="{space_after}" w:line="276" w:lineRule="auto"/>
    <w:rPr>
      {b_xml}{i_xml}
      <w:sz w:val="{size}"/>
      {color_xml}
    </w:rPr>
  </w:pPr>
  <w:r>
    <w:rPr>
      {b_xml}{i_xml}
      <w:sz w:val="{size}"/>
      {color_xml}
    </w:rPr>
    <w:t xml:space="preserve">{escape_xml(text)}</w:t>
  </w:r>
</w:p>"""

def create_table(rows_data, col_widths=None):
    if not rows_data:
        return ""

    xml = ["""<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9500" w:type="dxa"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>
      <w:left w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>
      <w:right w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E5E5E5"/>
      <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E5E5E5"/>
    </w:tblBorders>
    <w:tblCellMar>
      <w:top w:w="120" w:type="dxa"/>
      <w:left w:w="140" w:type="dxa"/>
      <w:bottom w:w="120" w:type="dxa"/>
      <w:right w:w="140" w:type="dxa"/>
    </w:tblCellMar>
  </w:tblPr>"""]

    for r_idx, row in enumerate(rows_data):
        is_header = (r_idx == 0)
        xml.append("  <w:tr>")
        if is_header:
            xml.append("    <w:trPr><w:tblHeader/></w:trPr>")

        for c_idx, cell_text in enumerate(row):
            bg_color = "0F6B66" if is_header else ("F8FAFC" if r_idx % 2 == 1 else "FFFFFF")
            txt_color = "FFFFFF" if is_header else "1A1A1A"
            bold = is_header

            xml.append(f"""    <w:tc>
      <w:tcPr>
        <w:shd w:val="clear" w:color="auto" w:fill="{bg_color}"/>
      </w:tcPr>
      <w:p>
        <w:pPr>
          <w:spacing w:after="60"/>
          <w:rPr>
            {'<w:b/>' if bold else ''}
            <w:sz w:val="18"/>
            <w:color w:val="{txt_color}"/>
          </w:rPr>
        </w:pPr>
        <w:r>
          <w:rPr>
            {'<w:b/>' if bold else ''}
            <w:sz w:val="18"/>
            <w:color w:val="{txt_color}"/>
          </w:rPr>
          <w:t xml:space="preserve">{escape_xml(cell_text)}</w:t>
        </w:r>
      </w:p>
    </w:tc>""")
        xml.append("  </w:tr>")

    xml.append("</w:tbl>")
    return "\n".join(xml)

def markdown_to_docx(md_path, docx_path):
    with open(md_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    body_elements = []
    in_table = False
    table_rows = []

    for line in lines:
        raw = line.rstrip('\r\n')
        stripped = raw.strip()

        # Handle tables
        if stripped.startswith('|') and stripped.endswith('|'):
            # check if it's separator
            if re.match(r'^\|[\s\-\:\.\w\d]+\|$', stripped) and '---' in stripped:
                continue
            cells = [c.strip() for c in stripped.strip('|').split('|')]
            table_rows.append(cells)
            in_table = True
            continue
        else:
            if in_table and table_rows:
                body_elements.append(create_table(table_rows))
                body_elements.append(create_p("", space_after=140))
                table_rows = []
                in_table = False

        if not stripped:
            continue

        # Headers
        if stripped.startswith('# '):
            title = stripped[2:].strip()
            body_elements.append(create_p(title, style='Heading1', bold=True, size=40, color="0F6B66", space_after=200, align='center'))
        elif stripped.startswith('## '):
            h2 = stripped[3:].strip()
            body_elements.append(create_p(h2, style='Heading2', bold=True, size=28, color="0F6B66", space_after=160))
        elif stripped.startswith('### '):
            h3 = stripped[4:].strip()
            body_elements.append(create_p(h3, style='Heading3', bold=True, size=24, color="134E4A", space_after=120))
        elif stripped.startswith('#### '):
            h4 = stripped[5:].strip()
            body_elements.append(create_p(h4, style='Heading4', bold=True, size=22, color="334155", space_after=100))
        elif stripped.startswith('- ') or stripped.startswith('* '):
            bullet_text = stripped[2:].strip()
            # remove markdown bold markers inside bullet
            clean_b = bullet_text.replace('**', '')
            body_elements.append(f"""<w:p>
  <w:pPr>
    <w:pStyle w:val="ListBullet"/>
    <w:spacing w:after="80" w:line="260" w:lineRule="auto"/>
    <w:ind w:left="420" w:hanging="240"/>
  </w:pPr>
  <w:r>
    <w:rPr><w:sz w:val="21"/></w:rPr>
    <w:t xml:space="preserve">&#8226;  {escape_xml(clean_b)}</w:t>
  </w:r>
</w:p>""")
        elif stripped.startswith('```'):
            continue
        elif stripped.startswith('---'):
            body_elements.append("""<w:p>
  <w:pPr>
    <w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="0F6B66"/></w:pBdr>
    <w:spacing w:after="160"/>
  </w:pPr>
</w:p>""")
        elif stripped.startswith('*Figure ') or stripped.startswith('_Figure '):
            fig_caption = stripped.strip('*_').strip()
            body_elements.append(create_p(fig_caption, italic=True, size=18, color="64748B", align='center', space_after=140))
        else:
            clean_p = stripped.replace('**', '')
            body_elements.append(create_p(clean_p, size=21, color="1E293B", space_after=120))

    if in_table and table_rows:
        body_elements.append(create_table(table_rows))
        body_elements.append(create_p("", space_after=140))

    body_xml = "\n".join(body_elements)

    document_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    {body_xml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720"/>
    </w:sectPr>
  </w:body>
</w:document>"""

    content_types_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>"""

    rels_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

    doc_rels_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""

    styles_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="22"/>
        <w:color w:val="1E293B"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:styleId="Normal" w:default="1">
    <w:name w:val="Normal"/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:rPr>
      <w:b/>
      <w:sz w:val="38"/>
      <w:color w:val="0F6B66"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:rPr>
      <w:b/>
      <w:sz w:val="28"/>
      <w:color w:val="0F6B66"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:rPr>
      <w:b/>
      <w:sz w:val="24"/>
      <w:color w:val="134E4A"/>
    </w:rPr>
  </w:style>
</w:styles>"""

    with zipfile.ZipFile(docx_path, 'w', zipfile.ZIP_DEFLATED) as docx:
        docx.writestr('[Content_Types].xml', content_types_xml)
        docx.writestr('_rels/.rels', rels_xml)
        docx.writestr('word/_rels/document.xml.rels', doc_rels_xml)
        docx.writestr('word/document.xml', document_xml)
        docx.writestr('word/styles.xml', styles_xml)

    print(f"SUCCESS: Generated {docx_path}")

if __name__ == '__main__':
    md_file = r'c:\Users\purva\Desktop\LabLens\LabLens_Detailed_Project_Report.md'
    docx_file = r'c:\Users\purva\Desktop\LabLens\LabLens_Detailed_Project_Report.docx'
    markdown_to_docx(md_file, docx_file)
