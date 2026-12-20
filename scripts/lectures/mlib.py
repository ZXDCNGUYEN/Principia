L = []
def lec(id, group, level, vi, en, svi, sen, body, quiz, practice=None):
    L.append(dict(id=id, group=group, level=level, title={'vi': vi, 'en': en}, summary={'vi': svi, 'en': sen}, body=body.strip(), quiz=quiz, practice=practice))
