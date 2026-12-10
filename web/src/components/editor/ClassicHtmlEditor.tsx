"use client";
import { CKEditor } from '@ckeditor/ckeditor5-react';
import { ClassicEditor, Essentials, Paragraph, Heading, Bold, Italic, Link, List, BlockQuote, Table, TableToolbar, Image, ImageInsertViaUrl, ImageToolbar, Undo, SourceEditing } from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';

export default function ClassicHtmlEditor({value, onChange}: {value:string; onChange:(value:string)=>void}) {
  return <div className="lcb-editor"><CKEditor editor={ClassicEditor} data={value} config={{
    licenseKey: 'GPL',
    plugins: [Essentials, Paragraph, Heading, Bold, Italic, Link, List, BlockQuote, Table, TableToolbar, Image, ImageInsertViaUrl, ImageToolbar, Undo, SourceEditing],
    toolbar: {items:['undo','redo','|','heading','|','bold','italic','link','insertImageViaUrl','insertTable','blockQuote','|','bulletedList','numberedList','|','sourceEditing'], shouldNotGroupWhenFull: false},
    table: {contentToolbar:['tableColumn','tableRow','mergeTableCells']},
  }} onChange={(_event,editor)=>onChange(editor.getData())} /></div>;
}
