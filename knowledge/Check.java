package cn.dialysis.kb;
public class Check {
 public static void main(String[] args)throws Exception {
  String s=RagSearch.format("{\"code\":0,\"data\":{\"chunks\":[{\"document_keyword\":\"study\",\"id\":\"c1\",\"content\":\"test\"}]}}");
  if(!s.contains("study · c1\ntest"))throw new AssertionError();
  System.out.println(s);
  try {RagSearch.format("{\"code\":101}");throw new AssertionError();}catch(java.io.IOException ok){}
  try {RagSearch.retrieve("http://localhost","a","b","c");throw new AssertionError();}catch(java.io.IOException ok){}
 }
}
