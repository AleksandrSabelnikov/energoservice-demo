'use client'
import {useDocumentInfo,useFormFields} from '@payloadcms/ui'
export function AttachmentLink(){const {id}=useDocumentInfo();const filename=useFormFields(([fields])=>fields.filename?.value)
return id&&typeof filename==='string'&&filename?<p><a href={'/staff/attachments/'+id} download>Скачать техническое задание: {filename}</a></p>:null}
