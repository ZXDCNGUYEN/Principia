L = []
def lec(subject, id, group, level, vi, en, svi, sen, body, quiz, practice=None):
    assert len(quiz) >= 4, id
    for q in quiz:
        assert len(q) == 4 and 0 <= q[2] < len(q[1]), (id, q[0])
    L.append(dict(id=id, subject=subject, group=group, level=level, title={'vi': vi, 'en': en}, summary={'vi': svi, 'en': sen}, body=body.strip(), quiz=quiz, practice=practice))
