const pool = require("../db");

exports.getRecruitsForSelect = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id,
        full_name,
        phone,
        city,
        desired_position
      FROM recruits
      WHERE profile_status != 'archived'
      ORDER BY full_name
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання рекрутів" });
  }
};

exports.getDocuments = async (req, res) => {
  try {
    const {
      search = "",
      document_type = "",
      recruit_id = ""
    } = req.query;

    let sql = `
      SELECT 
        rd.id,
        rd.recruit_id,
        rd.document_type,
        rd.file_name,
        rd.file_path,
        rd.uploaded_at,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        r.city AS recruit_city,

        u.full_name AS uploaded_by_name
      FROM recruit_documents rd
      JOIN recruits r ON rd.recruit_id = r.id
      JOIN users u ON rd.uploaded_by = u.id
      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          r.full_name LIKE ?
          OR r.phone LIKE ?
          OR rd.file_name LIKE ?
          OR rd.file_path LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value);
    }

    if (document_type) {
      sql += " AND rd.document_type = ?";
      params.push(document_type);
    }

    if (recruit_id) {
      sql += " AND rd.recruit_id = ?";
      params.push(recruit_id);
    }

    sql += " ORDER BY rd.uploaded_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання документів" });
  }
};

exports.getDocumentsByRecruitId = async (req, res) => {
  try {
    const { recruitId } = req.params;

    const [rows] = await pool.query(
      `
      SELECT 
        rd.*,
        u.full_name AS uploaded_by_name
      FROM recruit_documents rd
      JOIN users u ON rd.uploaded_by = u.id
      WHERE rd.recruit_id = ?
      ORDER BY rd.uploaded_at DESC
      `,
      [recruitId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання документів рекрута" });
  }
};

exports.createDocument = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      recruit_id,
      document_type,
      file_name,
      file_path,
      uploaded_by = 1
    } = req.body;

    const [result] = await connection.query(
      `
      INSERT INTO recruit_documents (
        recruit_id,
        document_type,
        file_name,
        file_path,
        uploaded_by
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        recruit_id,
        document_type || "other",
        file_name,
        file_path,
        uploaded_by
      ]
    );

    const documentId = result.insertId;

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, 'CREATE', 'recruit_document', ?, ?)
      `,
      [
        uploaded_by,
        documentId,
        JSON.stringify({ recruit_id, document_type, file_name, file_path })
      ]
    );

    await connection.commit();

    res.status(201).json({
      message: "Документ додано",
      document_id: documentId
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка додавання документа" });
  } finally {
    connection.release();
  }
};

exports.updateDocument = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { id } = req.params;

    const {
      recruit_id,
      document_type,
      file_name,
      file_path,
      uploaded_by = 1
    } = req.body;

    await connection.query(
      `
      UPDATE recruit_documents
      SET
        recruit_id = ?,
        document_type = ?,
        file_name = ?,
        file_path = ?,
        uploaded_by = ?
      WHERE id = ?
      `,
      [
        recruit_id,
        document_type || "other",
        file_name,
        file_path,
        uploaded_by,
        id
      ]
    );

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, 'UPDATE', 'recruit_document', ?, ?)
      `,
      [
        uploaded_by,
        id,
        JSON.stringify({ recruit_id, document_type, file_name, file_path })
      ]
    );

    await connection.commit();

    res.json({ message: "Документ оновлено" });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка оновлення документа" });
  } finally {
    connection.release();
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM recruit_documents WHERE id = ?", [id]);

    res.json({ message: "Документ видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка видалення документа" });
  }
};

exports.getNotes = async (req, res) => {
  try {
    const {
      search = "",
      recruit_id = ""
    } = req.query;

    let sql = `
      SELECT 
        rn.id,
        rn.recruit_id,
        rn.user_id,
        rn.note_text,
        rn.created_at,

        r.full_name AS recruit_name,
        r.phone AS recruit_phone,
        r.city AS recruit_city,

        u.full_name AS user_name
      FROM recruit_notes rn
      JOIN recruits r ON rn.recruit_id = r.id
      JOIN users u ON rn.user_id = u.id
      WHERE 1 = 1
    `;

    const params = [];

    if (search) {
      sql += `
        AND (
          r.full_name LIKE ?
          OR r.phone LIKE ?
          OR rn.note_text LIKE ?
          OR u.full_name LIKE ?
        )
      `;
      const value = `%${search}%`;
      params.push(value, value, value, value);
    }

    if (recruit_id) {
      sql += " AND rn.recruit_id = ?";
      params.push(recruit_id);
    }

    sql += " ORDER BY rn.created_at DESC";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання нотаток" });
  }
};

exports.getNotesByRecruitId = async (req, res) => {
  try {
    const { recruitId } = req.params;

    const [rows] = await pool.query(
      `
      SELECT 
        rn.*,
        u.full_name AS user_name
      FROM recruit_notes rn
      JOIN users u ON rn.user_id = u.id
      WHERE rn.recruit_id = ?
      ORDER BY rn.created_at DESC
      `,
      [recruitId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка отримання нотаток рекрута" });
  }
};

exports.createNote = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      recruit_id,
      user_id = 1,
      note_text
    } = req.body;

    const [result] = await connection.query(
      `
      INSERT INTO recruit_notes (
        recruit_id,
        user_id,
        note_text
      )
      VALUES (?, ?, ?)
      `,
      [recruit_id, user_id, note_text]
    );

    const noteId = result.insertId;

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, 'CREATE', 'recruit_note', ?, ?)
      `,
      [
        user_id,
        noteId,
        JSON.stringify({ recruit_id, note_text })
      ]
    );

    await connection.commit();

    res.status(201).json({
      message: "Нотатку додано",
      note_id: noteId
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка додавання нотатки" });
  } finally {
    connection.release();
  }
};

exports.updateNote = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { id } = req.params;

    const {
      recruit_id,
      user_id = 1,
      note_text
    } = req.body;

    await connection.query(
      `
      UPDATE recruit_notes
      SET
        recruit_id = ?,
        user_id = ?,
        note_text = ?
      WHERE id = ?
      `,
      [recruit_id, user_id, note_text, id]
    );

    await connection.query(
      `
      INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        new_data
      )
      VALUES (?, 'UPDATE', 'recruit_note', ?, ?)
      `,
      [
        user_id,
        id,
        JSON.stringify({ recruit_id, note_text })
      ]
    );

    await connection.commit();

    res.json({ message: "Нотатку оновлено" });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Помилка оновлення нотатки" });
  } finally {
    connection.release();
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM recruit_notes WHERE id = ?", [id]);

    res.json({ message: "Нотатку видалено" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка видалення нотатки" });
  }
};