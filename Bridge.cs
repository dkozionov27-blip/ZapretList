using System;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Windows.Forms;

class Bridge {
 public class Request { public string action; public string[] names; }
 static string config = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"ZapretList","selection.txt");
 static object Run(Request r) {
  if(r.action=="choose") {
   using(var dlg=new OpenFileDialog()){
    dlg.Title="Выбери файл list-general-user.txt";
    dlg.Filter="list-general-user.txt|list-general-user.txt;list-general-user";
    if(dlg.ShowDialog()!=DialogResult.OK) return new {cancel=true};
    Validate(dlg.FileName);
    File.WriteAllText(config,dlg.FileName);
   }
  }
  if(!File.Exists(config)) return new {file=""};
  string path=File.ReadAllText(config);
  Validate(path);
  if(r.action!="append") return new {file=Path.GetFileName(path)};
  return new {count=Append(path,r.names)};
 }
 static void Validate(string path){
  if(!Regex.IsMatch(Path.GetFileName(path),@"\Alist-general-user(\.txt)?\z",RegexOptions.IgnoreCase)
    || path.StartsWith(@"\\") || !File.Exists(path) || (File.GetAttributes(path)&FileAttributes.ReparsePoint)!=0)
   throw new Exception("Выбери локальный файл list-general-user.txt");
 }
 public static int Append(string path,string[] names){
  using(var f=new FileStream(path,FileMode.Open,FileAccess.ReadWrite,FileShare.Read)){
   string text;
   using(var reader=new StreamReader(f,Encoding.UTF8,false,4096,true)) text=reader.ReadToEnd();
   if(text.IndexOf('\0')>=0) throw new Exception("Нужен список UTF-8");
   var seen=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
   foreach(string line in text.TrimStart('\uFEFF').Split('\n')) seen.Add(line.Split('#')[0].Trim().TrimEnd('.'));
   var fresh=new List<string>();
   foreach(string n in names){
    if(n.Length>253 || !Regex.IsMatch(n,@"\A[a-z0-9][a-z0-9.-]*\z") || Uri.CheckHostName(n)!=UriHostNameType.Dns) continue;
    if(seen.Add(n)) fresh.Add(n);
   }
   if(fresh.Count>0){
    string nl=text.Contains("\n")&&!text.Contains("\r\n")?"\n":"\r\n";
    byte[] data=Encoding.UTF8.GetBytes((text.Length>0&&!text.EndsWith("\n")?nl:"")+String.Join(nl,fresh)+nl);
    f.Position=f.Length;
    f.Write(data,0,data.Length);
   }
   return fresh.Count;
  }
 }
 [STAThread] static void Main(){
  var json=new JavaScriptSerializer();
  object result;
  try{
   var input=new BinaryReader(Console.OpenStandardInput());
   int length=input.ReadInt32();
   if(length<1||length>1048576)return;
   result=Run(json.Deserialize<Request>(Encoding.UTF8.GetString(input.ReadBytes(length))));
  }catch(Exception e){result=new {error=e.Message};}
  byte[] bytes=Encoding.UTF8.GetBytes(json.Serialize(result));
  using(var output=new BinaryWriter(Console.OpenStandardOutput())){output.Write(bytes.Length);output.Write(bytes);}
 }
}
