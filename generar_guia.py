"""
Generador de Guía DOCX para Spring Boot 3 — SENA ADSO
Lee código real desde recursos/codigo-ejemplo/ y genera documento Word.
"""

import os
import subprocess
import sys

def check_dependencies():
    try:
        from docx import Document
    except ImportError:
        print("Instalando python-docx...")
        subprocess.run(
            [sys.executable, "-m", "pip", "install", "python-docx"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            check=True
        )
        from docx import Document
    return Document

def read_file_safe(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8-sig') as fh:
            return fh.read()
    except UnicodeDecodeError:
        with open(filepath, 'r', encoding='cp1252') as fh:
            return fh.read()

def collect_source_files(base_dir):
    files = {}
    for root, dirs, filenames in os.walk(base_dir):
        for f in filenames:
            if f.endswith(('.java', '.xml', '.properties', '.sql', '.yml', '.yaml', '.env.example', '.gitignore')):
                rel_path = os.path.relpath(os.path.join(root, f), base_dir)
                files[rel_path] = read_file_safe(os.path.join(root, f))
    return files

def generate_docx(source_dir, output_path):
    Document = check_dependencies()
    from docx import Document as Doc
    from docx.shared import Pt, Inches, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH

    doc = Doc()
    
    # --- Formato Institucional SENA GFPI-F-135 V04 ---
    title = doc.add_heading('PROCESO DE DIRECCIÓN DE FORMACIÓN PROFESIONAL', level=1)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    subtitle = doc.add_heading('GUÍA DE APRENDIZAJE (GFPI-F-135 V04)', level=2)
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    doc.add_paragraph('\n' + '='*70 + '\n')
    
    # 1. Identificación de la Guía
    doc.add_heading('1. IDENTIFICACIÓN DE LA GUÍA DE APRENDIZAJE', level=2)
    p_ident = doc.add_paragraph()
    p_ident.add_run('• Programa de Formación: ').bold = True
    p_ident.add_run('Análisis y Desarrollo de Software (ADSO) - Ficha ADSO 2026\n')
    p_ident.add_run('• Código del Programa: ').bold = True
    p_ident.add_run('228118 Version 2\n')
    p_ident.add_run('• Fase del Proyecto: ').bold = True
    p_ident.add_run('Ejecución (Fase 2 de 5 - Monolito Empresarial)\n')
    p_ident.add_run('• Actividad de Proyecto: ').bold = True
    p_ident.add_run('Diseñar e implementar el backend monolítico usando frameworks modernos de desarrollo empresarial.\n')
    p_ident.add_run('• Competencia: ').bold = True
    p_ident.add_run('220501096 - Desarrollar la estructura de datos y la lógica de la aplicación de acuerdo con los requerimientos.\n')
    p_ident.add_run('• Resultados de Aprendizaje (RAP): ').bold = True
    p_ident.add_run('Mapear base de datos relacional mediante JPA/Hibernate, codificar la lógica del Service de forma transaccional, estructurar el API REST y construir tests unitarios con mocking.')

    # 2. Presentación
    doc.add_heading('2. PRESENTACIÓN', level=2)
    doc.add_paragraph(
        'Estimado Aprendiz. Esta guía tiene como objetivo orientar su proceso de formación para dominar el framework '
        'Spring Boot 3, el estándar industrial de Java para aplicaciones empresariales. A través de este proyecto de Fincas y Cultivos '
        'usted comprenderá el uso de la Inyección de Dependencias, el mapeo de Entidades JPA con Hibernate, la creación de DTOs '
        'usando Java Records, la lógica transaccional y la auditoría de seguridad y pruebas unitarias con JUnit 5 y Mockito.\n\n'
        'Le invitamos a avanzar con compromiso en las actividades teóricas e interactivas utilizando herramientas avanzadas de '
        'asistencia de código y la guía de su instructor.'
    )

    # 3. Formulación de Actividades de Aprendizaje
    doc.add_heading('3. FORMULACIÓN DE LAS ACTIVIDADES DE APRENDIZAJE', level=2)
    
    doc.add_heading('3.1 Actividad de Reflexión Inicial', level=3)
    doc.add_paragraph(
        'Reflexione individualmente sobre el desarrollo tradicional de software corporativo: ¿Por qué las arquitecturas monolíticas '
        'siguen vigentes a pesar del auge de los microservicios? ¿Qué riesgos de seguridad y mantenibilidad existen cuando se '
        'programa sin separación de responsabilidades (por ejemplo, haciendo consultas SQL directas en la vista o controlador)?'
    )
    
    doc.add_heading('3.2 Actividades de Contextualización e Identificación de Conocimientos', level=3)
    doc.add_paragraph(
        'El estudiante debe revisar las diferencias clave entre un framework empresarial y una aplicación Java configurada manualmente. '
        'Identifique por qué la industria prefiere tipado estricto e inmutabilidad (Java Records) al diseñar APIs REST '
        'que procesan millones de registros financieros o de inventario.'
    )

    doc.add_heading('3.3 Actividades de Apropiación del Conocimiento (Teórica-Práctica)', level=3)
    doc.add_paragraph(
        'Estudie y ejecute de manera secuencial los 11 módulos interactivos provistos en la guía web, analizando los diagramas de flujo '
        'REST, la arquitectura MVC y la configuración de perfiles y seguridad JWT.'
    )

    doc.add_heading('3.4 Actividades de Transferencia del Conocimiento (Proyecto Real)', level=3)
    doc.add_paragraph(
        'A continuación se anexa el código fuente completo del sistema base (Fincas, Cultivos, Categorías, Productos y Usuarios) '
        'que el aprendiz debe implementar, depurar y probar utilizando el depurador y cURL en su IDE de preferencia (Antigravity o VS Code).'
    )
    
    doc.add_page_break()

    # --- 4. Anexo de Código Fuente Real ---
    doc.add_heading('4. ANEXO DE CÓDIGO FUENTE (CÓDIGO DE PRODUCCIÓN)', level=2)
    doc.add_paragraph('Analice el siguiente código fuente estructurado que soporta las evidencias del proyecto:')
    
    source_files = collect_source_files(source_dir)
    
    for filepath, content in source_files.items():
        ext = os.path.splitext(filepath)[1]
        lang_map = {'.java': 'Java', '.xml': 'XML', '.properties': 'Properties',
                     '.sql': 'SQL', '.yml': 'YAML', '.yaml': 'YAML'}
        lang = lang_map.get(ext, 'Texto')
        
        doc.add_heading(f'📄 Archivo: {filepath} ({lang})', level=3)
        p = doc.add_paragraph()
        p.style.font.name = 'Courier New'
        p.style.font.size = Pt(8)
        
        run = p.add_run(content)
        run.font.name = 'Courier New'
        run.font.size = Pt(8)
        
        doc.add_page_break()
    
    doc.save(output_path)
    print(f"✅ Guía oficial SENA generada exitosamente en: {output_path}")

if __name__ == '__main__':
    base_dir = os.path.dirname(os.path.abspath(__file__))
    source_dir = os.path.join(base_dir, 'recursos', 'codigo-ejemplo')
    
    # Cambiar destino de salida para que sea accesible desde la guía web
    downloads_dir = os.path.join(base_dir, 'web', 'downloads')
    if not os.path.exists(downloads_dir):
        os.makedirs(downloads_dir)
        
    output_path = os.path.join(downloads_dir, 'GFPI-F-135_Guia_Spring_Boot_3.docx')
    
    if not os.path.isdir(source_dir):
        print(f"❌ No se encuentra el código de origen en: {source_dir}")
        sys.exit(1)
    
    generate_docx(source_dir, output_path)
