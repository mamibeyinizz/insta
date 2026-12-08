import qrcode,json,sys
URL="https://plus.qrmenuofficial.com/?masa=bahce-6"
q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,border=0,box_size=1)
q.add_data(URL);q.make(fit=True)
m=[[1 if c else 0 for c in r] for r in q.get_matrix()]
json.dump({'url':URL,'n':len(m),'version':q.version,'m':m},open(sys.argv[1],'w'))
print('version',q.version,'modules',len(m))
